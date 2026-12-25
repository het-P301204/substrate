import { deviceComparisons } from '@/devices/device-comparisons'
import type { Comparison } from './types'

/** Pairs that are easy to mix up. Lessons show them by id. */
export const comparisons: Comparison[] = [
  {
    id: 'cpu-gpu', title: 'CPU or GPU?', names: ['CPU', 'GPU'],
    rows: [
      ['Built for', 'Finishing one task as soon as possible', 'Finishing a huge number of similar tasks'],
      ['Cores', 'A few, each large and clever', 'Hundreds or thousands, each simple'],
      ['Silicon spent on', 'Prediction, reordering and large caches, to avoid waiting', 'Arithmetic units, to do more sums at once'],
      ['Struggles with', 'The same sum on millions of numbers', 'Code that decides something new at every step'],
    ],
    cases: [
      { need: 'Run a web browser', pick: 0, why: 'A browser jumps between many different small jobs, with decisions everywhere. That needs a few quick, flexible cores.' },
      { need: 'Brighten every pixel in a photo', pick: 1, why: 'Millions of pixels need the same sum, and no pixel has to wait for another. Many simple cores win easily.' },
      { need: 'Play a 3D game', pick: 'both', why: 'The CPU works out what happens in the game. The GPU works out what it looks like.' },
    ],
  },
  {
    id: 'ram-rom', title: 'RAM or ROM?', names: ['RAM', 'ROM and flash'],
    rows: [
      ['Without power', 'Forgets everything', 'Keeps everything'],
      ['Writing', 'As quick as reading, any number of times', 'Slow, in blocks, and flash wears out. True ROM is written once'],
      ['Holds', 'Programs that are running, and what they are working on', 'The first code to run, firmware and saved files'],
      ['Typical size in a phone', 'Several gigabytes', 'Tens to hundreds of gigabytes of flash'],
    ],
    cases: [
      { need: 'Hold the frame being drawn on screen', pick: 0, why: 'It changes many times a second, and nobody needs it after the power goes.' },
      { need: 'Store the code that starts a washing machine', pick: 1, why: 'It must still be there after months unplugged, and it hardly ever changes.' },
      { need: 'Edit a photo, then keep it', pick: 'both', why: 'The photo is copied from flash into RAM while you work, and written back when you save.' },
    ],
  },
  {
    id: 'mpu-mcu', title: 'Microprocessor or microcontroller?', names: ['Microprocessor', 'Microcontroller'],
    rows: [
      ['On the chip', 'Processor cores and cache. Main memory and storage are separate chips', 'Processor, memory, storage and peripherals together'],
      ['Memory', 'Gigabytes', 'Kilobytes to a few megabytes'],
      ['Runs', 'A full operating system and many programs', 'Usually one program, forever'],
      ['Ready after power-on', 'Seconds', 'Milliseconds'],
      ['Power', 'Watts', 'Milliwatts, and microwatts asleep'],
    ],
    cases: [
      { need: 'A remote control that runs for years on two batteries', pick: 1, why: 'It does one small job and sleeps the rest of the time. A microcontroller asleep uses almost nothing.' },
      { need: 'A tablet that browses the web', pick: 0, why: 'A browser needs gigabytes of memory and an operating system. That is far beyond a microcontroller.' },
      { need: 'A robot vacuum that maps your home', pick: 'both', why: 'A processor running Linux builds the map. Microcontrollers handle the motors and bump sensors, where timing must never slip.' },
    ],
  },
  {
    id: 'hdd-ssd', title: 'Hard disk or solid-state drive?', names: ['Hard disk', 'Solid-state drive'],
    rows: [
      ['Stores data as', 'Magnetised spots on a spinning platter', 'Charge trapped in flash cells'],
      ['Finding a file', 'An arm has to move and the platter has to turn: milliseconds', 'Nothing moves: a small fraction of a millisecond'],
      ['Wears out by', 'Mechanical failure, or a knock while running', 'A limited number of writes to each cell'],
      ['Cost for each terabyte', 'Lower', 'Higher'],
      ['Power', '5 to 10 W for a desktop drive, even while waiting', 'A few watts at work, and almost nothing when idle'],
      ['Erasing it safely', 'Overwriting works, since data stays where it was written', 'Copies may linger in spare blocks. Use its built-in erase command, or encrypt from the start'],
    ],
    cases: [
      { need: 'Make an old laptop start faster', pick: 1, why: 'Starting up reads thousands of small files from all over the drive. That is exactly where a moving arm is slowest.' },
      { need: 'Keep 40 TB of backups cheaply', pick: 0, why: 'Backups are large, read rarely and read in order, so the slow arm hardly matters and the low price does.' },
    ],
  },
  {
    id: 'tcp-udp', title: 'TCP or UDP?', names: ['TCP', 'UDP'],
    rows: [
      ['Before sending', 'Both sides greet each other first', 'Just sends'],
      ['Lost data', 'Noticed and sent again', 'Not noticed. The program must cope'],
      ['Order', 'Arrives in the order it was sent', 'May arrive in any order'],
      ['Used by', 'Web pages, email, file transfer', 'Live calls, games, DNS, and QUIC, which carries much of the modern web'],
    ],
    cases: [
      { need: 'Download a file', pick: 0, why: 'One missing byte can ruin a file, and a short wait for it does no harm.' },
      { need: 'Make a video call', pick: 1, why: 'A lost scrap of sound is useless if it arrives half a second late. Better to skip it and carry on.' },
    ],
  },
  {
    id: 'bluetooth-wifi', title: 'Bluetooth or Wi-Fi?', names: ['Bluetooth Low Energy', 'Wi-Fi'],
    rows: [
      ['Designed for', 'Small messages between nearby devices', 'Large amounts of data, for a whole home'],
      ['Speed', 'Up to about 2 Mbit/s over the air', 'Hundreds of Mbit/s and more'],
      ['Power', 'Can run for months or years on a coin cell', 'Too hungry for a tiny battery, unless used in short bursts'],
      ['Connects to', 'Usually one phone or hub', 'A network, and through it the internet'],
      ['Security', 'Keys are agreed once, at pairing', 'One password for all, turned into a separate key for each device'],
    ],
    cases: [
      { need: 'Send heart rate to a phone all day', pick: 0, why: 'A few bytes each second. The radio can sleep almost all the time.' },
      { need: 'Install a large update on a watch', pick: 1, why: 'Hundreds of megabytes would take hours over a low-energy link. Many watches wait until they are charging, then use Wi-Fi.' },
      { need: 'Watch and phone in the same home', pick: 'both', why: 'Many watches use Bluetooth when the phone is close, and fall back to Wi-Fi when it is in another room.' },
    ],
  },
]

const byId = new Map([...comparisons, ...deviceComparisons].map((x) => [x.id, x]))
export const getComparison = (id: string) => byId.get(id)
