import { block, breadboard, bug, cite, part, pin, project, source, sum, test } from './write'

const code = `// lampd: a button toggles a light. For Linux with the GPIO character device.
#include <errno.h>
#include <fcntl.h>
#include <linux/gpio.h>
#include <stdio.h>
#include <string.h>
#include <sys/ioctl.h>
#include <unistd.h>

#define CHIP "/dev/gpiochip0"
#define BUTTON 17                     /* to ground when pressed */
#define LAMP 27

static int request(int chip, unsigned line, __u64 flags, unsigned debounce_us) {
    struct gpio_v2_line_request r;
    memset(&r, 0, sizeof r);
    r.offsets[0] = line;
    r.num_lines = 1;
    strcpy(r.consumer, "lampd");      /* shown to others who want the line */
    r.config.flags = flags;
    if (debounce_us) {
        r.config.num_attrs = 1;
        r.config.attrs[0].mask = 1;
        r.config.attrs[0].attr.id = GPIO_V2_LINE_ATTR_ID_DEBOUNCE;
        r.config.attrs[0].attr.debounce_period_us = debounce_us;
    }
    if (ioctl(chip, GPIO_V2_GET_LINE_IOCTL, &r) < 0) return -1;
    return r.fd;                      /* the line belongs to us until we end */
}

static int set(int fd, int on) {
    struct gpio_v2_line_values v = {.bits = on ? 1 : 0, .mask = 1};
    return ioctl(fd, GPIO_V2_LINE_SET_VALUES_IOCTL, &v);
}

int main(void) {
    int chip = open(CHIP, O_RDWR | O_CLOEXEC);
    if (chip < 0) { perror(CHIP); return 1; }
    int button = request(chip, BUTTON,
        GPIO_V2_LINE_FLAG_INPUT | GPIO_V2_LINE_FLAG_BIAS_PULL_UP | GPIO_V2_LINE_FLAG_EDGE_FALLING, 25000);
    int lamp = request(chip, LAMP, GPIO_V2_LINE_FLAG_OUTPUT, 0);
    if (button < 0 || lamp < 0) { perror("line request"); return 1; }
    close(chip);

    int on = 0;
    puts("ready");
    fflush(stdout);
    for (;;) {
        struct gpio_v2_line_event e;
        ssize_t n = read(button, &e, sizeof e);   /* sleeps until a press */
        if (n < 0 && errno == EINTR) continue;
        if (n != (ssize_t)sizeof e) { perror("read"); return 1; }
        on = !on;
        if (set(lamp, on) < 0) { perror("set"); return 1; }
        printf("lamp %s\\n", on ? "on" : "off");
        fflush(stdout);
    }
}
`
const unit = `[Unit]
Description=Button and lamp

[Service]
ExecStart=/usr/local/bin/lampd
Restart=on-failure
RestartSec=1
DynamicUser=yes
SupplementaryGroups=gpio
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateNetwork=yes

[Install]
WantedBy=multi-user.target
`
const package_ = `# package/lampd/lampd.mk, for a system of your own with Buildroot
LAMPD_VERSION = 1.0
LAMPD_SITE = $(BR2_EXTERNAL_LAMP_PATH)/package/lampd/src
LAMPD_SITE_METHOD = local

define LAMPD_BUILD_CMDS
	$(TARGET_CC) $(TARGET_CFLAGS) $(TARGET_LDFLAGS) -Wall -o $(@D)/lampd $(@D)/lampd.c
endef

define LAMPD_INSTALL_TARGET_CMDS
	$(INSTALL) -D -m 0755 $(@D)/lampd $(TARGET_DIR)/usr/bin/lampd
endef

$(eval $(generic-package))
`
export default project({
  id: 'linux-device',
  objective: 'The same button and lamp as in project 2, but under Linux: a small program, a service that starts by itself, and finally a system image that contains nothing else.',
  requirements: ['The lamp reacts within 50 ms to a press.', 'The program needs no processor time while it waits.', 'It starts at power-on, and again if it crashes.', 'It runs without administrator rights and without access to files or network.', 'The final image contains only what the lamp needs.'],
  diagram: { label: 'A button line raises an interrupt in the kernel. The GPIO driver wakes a small service in user space, which asks the kernel to set the lamp line. The init system watches the service.', nodes: { button: ['Button, GPIO 17', 0, 0, 'machines'], driver: ['GPIO driver', 1, 0, 'code'], device: ['/dev/gpiochip0', 2, 0, 'code'], program: ['lampd', 2, 1, 'code'], init: ['systemd', 3, 1, 'code'], lamp: ['LED, GPIO 27', 0, 1, 'machines'], tree: ['Device tree', 1, 1, 'connection'] }, links: ['button>driver: interrupt', 'driver<>device', 'device<>program: events, values', 'init>program: starts, restarts', 'driver>lamp: level', 'tree>driver: where the pins are'] },
  blocks: [
    block('button', 'Button', 'Pulls the line to ground.', 'The pull-up is switched on by the driver.'), block('driver', 'GPIO driver', 'Knows this chip.', 'It is part of the kernel. It handles the interrupt and filters the bounce.'), block('device', '/dev/gpiochip0', 'The door for programs.', 'A file that is not a file. Programs ask for a line, and get it for themselves alone.'),
    block('program', 'lampd', 'Decides.', 'An ordinary program in user space. If it crashes, the system goes on.'), block('init', 'systemd', 'Starts and watches it.', 'It also takes away every right that the program does not need.'), block('lamp', 'LED', 'Shows the state.', '330 ohms in series, as always.'), block('tree', 'Device tree', 'Tells the kernel what is soldered where.', 'The same kernel can thus run on many boards.'),
  ],
  parts: [part('Raspberry Pi 3, 4 or Zero 2 W', 1, 'With power supply and memory card. On a Pi 5 the pins belong to another chip, so check the number with gpioinfo.', undefined, cite('piDocs', 'Pins, start-up and configuration.')), part('Push button', 1, '', 'mechanical-switch'), part('LED with 330 Ω', 1, '', 'led'), breadboard, part('A Linux computer', 1, 'For building the image. 30 GB of free space.')],
  circuit: ['GPIO 17 through the button to ground. GPIO 27 through 330 ohms and the LED to ground.', 'The pins work with 3.3 V and stand no more. A 5 V signal destroys them.', 'GPIO numbers are not the numbers of the pins on the header. GPIO 17 is pin 11, and GPIO 27 is pin 13.'],
  sums: [sum('LED current', '(3.3 V − 1.9 V) ÷ 330 Ω', '4.2 mA'), sum('Memory of the program', 'typically below 2 MB', 'the system around it needs far more'), sum('Time from power-on to ready', 'typically 15 to 40 s with the full system, a few seconds with your own', 'an Uno needs a second or two')],
  pins: [pin('GPIO 17 (pin 11)', 'Button to ground', 'Pull-up inside'), pin('GPIO 27 (pin 13)', '330 Ω, then LED', 'Output'), pin('Ground (pin 9)', 'Button and LED', '')],
  architecture: ['Kernel and program share the work. The kernel owns the hardware, notices the edge and removes the bounce. The program decides what it means.', 'While it waits in `read()`, the program uses no processor time at all. The kernel wakes it.', 'Every call can fail, and each failure ends the program with a message. Restarting is the job of the init system.', 'Three stages: first by hand, then as a service, then in an image of your own. Each stage is a finished, working thing.'],
  code: [source('lampd.c', code, [['strcpy(r.consumer', 'If another program wants this line, it is told who has it.'], ['DEBOUNCE;', 'Compare with project 2: here the kernel does the filtering.'], ['belongs to us until', 'A line can have only one owner. When the program ends, the kernel takes it back.'], ['EDGE_FALLING', 'Tell me only when it goes from high to low.'], ['sleeps until', 'No loop, no polling, no load.']], 'c'),
    source('lampd.service', unit, [['Restart=on-failure', 'If it crashes, it is back after a second.'], ['DynamicUser', 'A user that exists only while the service runs.'], ['ProtectSystem', 'The whole file system becomes read only for it.'], ['PrivateNetwork', 'A lamp switch has no business on the network.']], 'ini'), source('lampd.mk', package_, [['LAMPD_SITE_METHOD', 'The source lies next to this file, and is copied.'], ['TARGET_CC', 'The cross compiler, which runs on your computer and builds for the Pi.']], 'makefile')],
  checked: 'The program was cross-compiled for 64-bit Arm Linux with all warnings on. The service file and the Buildroot package follow the documentation and were not run.',
  assembly: ['Install the normal system on the card, connect button and LED, and log in.', 'Look at `gpioinfo`: lines 17 and 27 must be free. Try the hardware first with `gpioget` and `gpioset`.', 'Compile with `gcc -Wall -o lampd lampd.c`, and run it by hand.', 'Copy it to /usr/local/bin and the service file to /etc/systemd/system. Then `systemctl enable --now lampd`.', 'For an image of your own: get Buildroot, choose the configuration of your board, add the package through an external tree, and run `make`. Buildroot starts programs with BusyBox and not with systemd, so add a start script /etc/init.d/S90lampd as well. Or choose systemd, install the service file, change its path to /usr/bin/lampd, and create the group gpio. The first time takes an hour or more.', 'Write output/images/sdcard.img to a second card.'],
  tests: [test('Press the button.', 'The LED changes, and `journalctl -u lampd` shows a line.'), test('Run `top` while it waits.', 'lampd uses 0% of the processor.'), test('Kill it with `kill -9`.', 'It is back within two seconds.'), test('Start a second copy by hand.', '“Device or resource busy”: the line has an owner.'), test('Measure the time from power-on to the first reaction, in both systems.', 'Your own image is several times faster.')],
  debugging: [bug('“No such file or directory” for the chip', 'Look at `ls /dev/gpiochip*` and `gpioinfo`. On some boards the pins are on another number.'), bug('“Permission denied”', 'Your user is not in the group gpio, or the group has another name in your system.'), bug('Every press counts twice', 'The driver ignored the debounce time. Raise it, or filter in the program.'), bug('The image does not start', 'Connect a serial cable to GPIO 14 and 15, and read what the bootloader and the kernel say.')],
  security: ['The service has no rights that it does not need. If someone finds a hole in it, they gain a lamp.', 'Every package in an image brings its own future bugs. Leave out what you do not use, and keep a list of what is inside.', 'Change passwords, use SSH keys, and switch the serial console off in a product.', 'An image that cannot be updated is finished on the day of its first serious bug. Plan two system partitions from the start.'],
  improvements: ['Write a small kernel driver, or describe button and LED in the device tree. The kernel can then do all of it without any program.', 'Make the root file system read only.', 'Add an update with two partitions and a way back.'],
  references: [cite('gpioChardev', 'Requesting lines, events and debouncing.'), cite('buildroot', 'External trees and generic packages.'), cite('deviceTree', 'How the kernel learns about the board.'), cite('piDocs', 'Pins of the boards.')],
})
