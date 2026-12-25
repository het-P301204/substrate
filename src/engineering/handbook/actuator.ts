import type { HandbookEntry } from '../types'
import { cite, entry, lab, v } from './write'

export default [
  entry('dc-motor', {
    inside: 'A turning part with coils, permanent magnets around it, and two brushes that slide on a ring of contacts. The ring switches the coils over at the right moment.',
    works: 'Current in a magnetic field feels a force. The faster the motor turns, the more voltage it makes itself, against the supply. That is why the current is highest at standstill and falls with speed.',
    drive: 'Through a transistor for one direction, or an [[h-bridge|H-bridge]] for both. Always with a path for the coil current when the switch opens. A pin cannot do it: even a toy motor takes hundreds of milliamps.',
    control: 'Speed with [[pwm|PWM]], often around 20 kHz so that nobody hears it. For exact speed or position add an encoder and a control loop.',
    choose: 'Voltage, torque and speed under load, then **stall current**. The driver and the battery must survive a stalled motor, not only a running one. Gears trade speed for torque.',
    fails: 'A blocked motor draws its stall current and burns. Brushes wear out and make sparks, which disturb radios and sensors. A small capacitor across the motor helps.',
    used: 'Toys, fans, windows in cars, pumps, robot wheels.',
  }, [['Motor and H-bridge', v('motor-driver')], ['Control the speed', lab('robotics', 'motor-speed')], ['Motors and drivers', '/learn/motors-and-drivers']], [cite('drv8833', 'What a small motor driver can supply.')]),
  entry('servo-motor', {
    inside: 'A small DC motor, gears, a sensor for the angle, and a circuit that compares the angle with the order.',
    works: 'It is a control loop in a box. You send the wanted angle, and it turns until its own sensor agrees. Then it holds.',
    drive: 'Three wires: supply, ground and signal. The supply must come from a strong source, not from a pin. When it starts or pushes, it may take close to an ampere.',
    control: 'A pulse every 20 ms. About 1 ms means one end, 1.5 ms the middle, 2 ms the other end. The exact limits differ between servos, so find them carefully. A library does the timing.',
    choose: 'Torque in kg·cm at your voltage, then metal or plastic gears. For continuous turning there are special types, in which the pulse sets the speed.',
    fails: 'It hums and gets hot when it pushes against an end stop. If the board restarts whenever the servo moves, the supply is too weak.',
    used: 'Model aircraft, robot arms, camera mounts, small locks and lids.',
  }, [['Move a servo', lab('microcontroller', 'servo')], ['Open loop, closed loop, PID', v('feedback-control')], ['Project: servo mechanism', '/engineering/projects/servo-mechanism']], []),
  entry('stepper-motor', {
    inside: 'A toothed magnet that turns between two sets of coils. Nothing slides except the bearings.',
    works: 'Each change of the coil currents pulls the magnet one step further. Common ones take 200 steps for a turn, 1.8° each. Holding still also needs current.',
    drive: 'With a driver chip that regulates the current through each coil. Set the current limit first, or the motor and the chip overheat.',
    control: 'Two signals: step and direction. The driver can divide a step into smaller ones, which makes it smoother and quieter. Start slowly and speed up, because it cannot jump to full speed.',
    choose: 'Torque at the speed you need, since it falls quickly with speed. Then the current for each coil, to match the driver.',
    fails: 'Overloaded, it skips steps and does not know it. Every position after that is wrong. Machines therefore find a switch at the start, or add an encoder.',
    used: '3D printers, scanners, valves, small machine tools.',
  }, [['Motors and drivers', '/learn/motors-and-drivers'], ['Topic: motors', '/explore/robotics/motors-servos']], [cite('drv8825', 'Current and microstepping of a common driver.')]),
  entry('brushless-motor', {
    inside: 'Three sets of fixed coils, and a ring of magnets that turns. No brushes, so nothing wears but the bearings.',
    works: 'Electronics switch the three coils in turn, so that the magnetic field always runs a little ahead of the magnets.',
    drive: 'Six transistors in three pairs. A ready-made box for this is called an ESC. Its brain must know where the magnets are, from sensors or from the voltage of the coil that is idle.',
    control: 'Simple switching in six steps, or field-oriented control, which feeds three smooth currents and runs quieter and more efficiently.',
    choose: 'The constant K_V tells how many turns a minute each volt gives without load. Low for torque, high for speed. Then current and cooling.',
    fails: 'If both transistors of one pair conduct at the same time, the battery is shorted. Driver chips insert a short pause to prevent it. Without position feedback it may jerk or fail to start.',
    used: 'Drones, disk drives, fans, electric bikes and cars.',
  }, [['Drone', '/how-things-work/drone'], ['Motors and drivers', '/learn/motors-and-drivers']], [cite('bldc', 'Ways to switch and sense a brushless motor.'), cite('foc', 'Field-oriented control.')]),
  entry('solenoid', {
    inside: 'A coil with a movable iron core and a spring.',
    works: 'Current pulls the core in. Without current the spring pushes it out. Close to the end the pull is much stronger than at the beginning.',
    drive: 'A transistor and a flyback diode, like a relay. Give it full current to pull in, then less to hold. That saves most of the heat.',
    control: 'On or off. For valves that need something in between, very fast switching sets an average.',
    choose: 'Force at the distance you need, voltage, and **duty**: many may be on only for a short time, or they burn.',
    fails: 'Left on for minutes, it burns out if it was made for seconds. Dirt blocks the core. Decide what should happen when the power fails: a door that stays shut can trap people.',
    used: 'Door locks, water valves, pinball machines, car starters.',
  }, [['Smart lock', '/how-things-work/smart-lock'], ['Topic: actuators', '/explore/embedded/actuators']], []),
  entry('linear-actuator', {
    inside: 'A motor, gears and a long screw with a nut that slides. Often a switch at each end, and sometimes a sensor for the position.',
    works: 'The turning screw pushes the nut along. The screw also holds its place without power, because the nut cannot easily turn it backwards.',
    drive: 'Like a DC motor, through an H-bridge.',
    control: 'Time, end switches, or a position sensor with a control loop.',
    choose: 'Force, length of stroke and speed. A strong one is slow. Check how long it may run before it must rest.',
    fails: 'It crushes whatever is in the way unless the current is watched. A sudden rise of the current means that it has met something.',
    used: 'Height-adjustable desks, hospital beds, windows, sun-tracking panels.',
  }, [['Motor and H-bridge', v('motor-driver')], ['Topic: actuators', '/explore/embedded/actuators']], []),
  entry('motor-driver', {
    inside: 'Four transistors in the shape of an H with the motor as the bar, a part that switches them quickly, and protection against too much current and heat.',
    works: 'Closing two opposite corners sends current through the motor one way, the other two corners the other way. Two on the same side brake it.',
    drive: 'Two or three pins from the controller, a strong supply for the motor, and a common ground for both. A large capacitor near the driver catches the surges.',
    control: 'One pin gives [[pwm|PWM]] for speed, another the direction. Many drivers can also measure the motor current.',
    choose: 'Continuous current, not the peak on the front page, and at your temperature. Then the voltage range and the logic level. Old bipolar drivers lose around 2 volts. Modern MOSFET drivers lose far less.',
    fails: 'Both transistors on one side at once make a short circuit, called shoot-through. A good driver makes that impossible. When a motor is braked, energy flows back into the supply and raises its voltage.',
    used: 'Robots, printers, car seats, blinds.',
  }, [['Motor and H-bridge', v('motor-driver')], ['Topic: motor drivers', '/explore/robotics/motor-drivers']], [cite('drv8833', 'Voltage range, current and protections of a small driver.')], {
    part: 'DRV8833, two H-bridges', source: cite('drv8833', 'All values in this table.'), rows: [['Motor supply', '2.7 to 10.8 V', 'Three AA cells up to a two-cell lithium pack. Two AA cells soon fall below 2.7 V. Not for 12 V.'], ['Resistance of both transistors in the path', '360 mΩ typical', 'At 1 A it loses about 0.36 V, and turns 0.36 W into heat.'], ['Output current', '1.5 A continuous for each bridge, 2 A for short times', 'Only with the chip’s metal pad soldered to a large copper area.']] }),
] satisfies HandbookEntry[]
