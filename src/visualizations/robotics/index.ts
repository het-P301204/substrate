import { armModel } from '../components'
import { define, type Visualization } from '../types'
import { control, echo, encoder, motor, park, reach, roll, RUN, SLOTS, type ControlState, type Drive, type Echo, type EncoderState, type Loop, type MotorState, type Reach, type Rover } from './models'
import { ControlScene, EchoScene, EncoderScene, MotorScene, ReachScene, RoverScene } from './scenes'

const motorBridge = define<MotorState>({
  id: 'motor-driver', size: [850, 420], Scene: MotorScene,
  look: 'A DC motor between four switches. The arrangement looks like the letter H, so it is called an H-bridge.',
  together: 'Two switches on a diagonal send current through the motor one way, the other two send it the other way. Switching them on and off quickly controls the speed. The heavier the load, the more current the motor takes.',
  change: ['Choose the other diagonal, and the motor turns the other way.', 'Lower the duty cycle, and it turns more slowly.', 'More load: slower, and more current. In the end it stalls, and all the power becomes heat.'],
  limits: 'A small 12 V motor with textbook equations. The pulses are shown as their average. How the speed builds up is left out, and so are gears.',
  parameters: [{ key: 'drive', name: 'Do', type: 'choice', value: 'forward', options: [['forward', 'Forward'], ['backward', 'Back'], ['coast', 'Roll'], ['brake', 'Brake']] }, { key: 'duty', name: 'Duty cycle', type: 'range', value: 60, min: 0, max: 100, step: 5, show: (v) => `${v}%`, when: (p) => p.drive === 'forward' || p.drive === 'backward' }, { key: 'load', name: 'Load', type: 'range', value: 10, min: 0, max: 100, step: 2, show: (v) => `${v}%` }],
  model: { kind: 'clock', state: (p, t) => motor(p.drive as Drive, p.duty as number, p.load as number, t), length: 60, rate: 1, loop: true, step: 0.1, show: (t) => `${t.toFixed(1)} s` },
  readings: (s) => [['Average voltage', `${Math.abs(s.volts).toFixed(1)} V`], ['Current', `${s.amps.toFixed(1)} A`], ['Speed', `${Math.round(Math.abs(s.rpm)).toLocaleString('en-GB')} /min`], ['Heat in the coil', `${s.heat.toFixed(1)} W`]],
  says: (s) => s.drive === 'coast' ? 'All switches are open. The motor gets nothing and rolls to a stop.' : s.drive === 'brake' ? 'Both ends are joined to ground. A turning motor is then a generator that works against itself, and stops quickly.' : s.stalled ? 'It cannot move the load. The whole current heats the coil, and soon destroys it.' : `Switches ${s.closed.join(' and ')} are closed. The motor turns ${s.drive}.`,
  legend: [{ tone: 'amber', mark: 'dash', text: 'Current' }, { tone: 'mint', mark: 'line', text: 'Closed switch' }],
  components: [
    { id: 'motor', name: 'DC motor', purpose: 'Turns current into movement.', how: 'Current in a coil makes a magnetic field that pushes against magnets. While it turns, the coil makes a voltage against the supply, which limits the current.', fails: 'Blocked, it takes many times its normal current.', term: 'actuator', topic: 'motors-servos', now: (s) => `${Math.round(Math.abs(s.rpm))} turns a minute` },
    { id: 'switches', name: 'Four switches', purpose: 'Decide the direction.', how: 'In a real driver they are MOSFETs. A small logic circuit makes sure that two switches above each other are never closed together.', fails: 'If 1 and 3 closed at the same time, they would short the supply. This is called shoot-through.', term: 'mosfet', topic: 'motor-drivers', now: (s) => (s.closed.length ? `Closed: ${s.closed.join(' and ')}` : 'All open') },
    { id: 'supply', name: 'Supply', purpose: 'Gives the energy.', how: 'It is separate from the supply of the microcontroller, because motors make the voltage jump.', topic: 'power-regulation' },
    { id: 'behaviour', name: 'Speed and load', purpose: 'Show what the motor can do.', how: 'Without load it is fastest. With each bit of load it gets slower and takes more current, in a straight line down to the stall.', topic: 'mechanical-systems', now: (s) => `${s.load}% of the load that stops it at full voltage` },
  ],
  steps: [
    { title: 'Forward', text: 'Switches 1 and 4 are closed. Current runs from the top left through the motor to the bottom right.', lit: ['switches', 'motor'] },
    { title: 'Back', text: 'Now 2 and 3 are closed. The current runs through the motor the other way, and so it turns the other way.', set: { drive: 'backward' }, lit: ['switches', 'motor'], offer: ['drive'] },
    { title: 'Speed', text: 'Closed for only 30% of the time, the motor gets 30% of the voltage on average.', set: { duty: 30 }, lit: ['motor'], offer: ['duty'] },
    { title: 'Too heavy', text: 'The motor cannot move this load. Its current is now limited only by the resistance of its wire, and everything becomes heat.', set: { duty: 60, load: 90 }, lit: ['motor', 'behaviour'], offer: ['load', 'duty'] },
    { title: 'Stop', text: 'With 3 and 4 closed, both ends of the motor are joined. That brakes it. With all switches open it would roll on.', set: { drive: 'brake' }, lit: ['switches'], offer: ['drive'] },
  ],
})

const n = (v: number, d = 1) => `${v.toFixed(d)}°`
const pid = define<ControlState>({
  id: 'feedback-control', size: [860, 395], Scene: ControlScene,
  look: 'An arm with a weight at its end, as in a servo. It should go to an angle and stay there. The curves show how it does.',
  together: 'With open-loop control the motor runs for a planned time, and nobody checks the result. With closed-loop control a sensor measures the angle, the controller compares it with the goal, and corrects, hundreds of times a second.',
  change: ['P reacts to the present error. More of it makes the arm quicker, and in the end shaky.', 'I adds up past errors, and removes what is left over.', 'D reacts to speed, and calms the movement down.', 'Without a sensor, the weight pulls the arm down and nobody notices.'],
  limits: 'One joint, one weight, a motor with a limit, and a perfect sensor without delay. The numbers for P, I and D fit this arm only. A real servo also has gears with some play.',
  parameters: [
    { key: 'way', name: 'Control', type: 'choice', value: 'closed', options: [['open', 'Open loop'], ['closed', 'Closed loop']] }, { key: 'target', name: 'Goal', type: 'range', value: 60, min: -40, max: 120, step: 5, show: (v) => `${v}°` }, { key: 'weight', name: 'Weight', type: 'range', value: 0.6, min: 0, max: 1.5, step: 0.1, show: (v) => `${v.toFixed(1)} kg` },
    { key: 'kp', name: 'P, now', type: 'range', value: 0.02, min: 0, max: 0.15, step: 0.005, show: (v) => v.toFixed(3), when: (p) => p.way === 'closed' }, { key: 'ki', name: 'I, the past', type: 'range', value: 0, min: 0, max: 0.2, step: 0.01, show: (v) => v.toFixed(2), when: (p) => p.way === 'closed' }, { key: 'kd', name: 'D, the change', type: 'range', value: 0, min: 0, max: 0.02, step: 0.001, show: (v) => v.toFixed(3), when: (p) => p.way === 'closed' }, { key: 'push', name: 'Give it a push at 3 s', type: 'switch', value: false },
  ],
  model: { kind: 'clock', state: (p, t) => control(p as unknown as Loop, t), length: RUN, rate: 1, step: 0.1, loop: true, show: (t) => `${t.toFixed(1)} s` },
  readings: (s) => [['Angle', n(s.angle)], ['Error', n(s.error)], ['Error at the end', n(s.run.error)], ['Overshoot', n(s.run.over)]],
  says: (s) => s.way === 'open' ? 'The motor ran for its planned time. What happens after that, nobody checks.' : s.run.restless ? (s.ki > 0 ? 'It keeps swinging. There is too much I for so little P.' : 'It is still moving after five seconds. P is too weak to get there in time.') : Math.abs(s.run.error) > 1 ? `It settles ${Math.abs(s.run.error).toFixed(1)}° ${s.run.error > 0 ? 'below' : 'above'} the goal. P alone needs an error in order to push at all.` : s.run.over > 3 ? 'It gets there, but swings past the goal first.' : 'It gets there and stays there.',
  legend: [{ tone: 'violet', mark: 'dash', text: 'Goal' }, { tone: 'mint', mark: 'line', text: 'Real angle' }, { tone: 'amber', mark: 'line', text: 'Drive of the motor' }],
  components: [
    { id: 'goal', name: 'Goal', purpose: 'Says where the arm should be.', how: 'A hobby servo gets it as the length of a pulse: about 1 millisecond for one end and 2 for the other, 50 times a second.', topic: 'motors-servos', now: (s) => `${s.target}°` },
    { id: 'arm', name: 'Arm and weight', purpose: 'What has to be moved.', how: 'The weight pulls hardest when the arm is level.', topic: 'mechanical-systems', now: (s) => n(s.angle) },
    { id: 'motor', name: 'Motor', purpose: 'Pushes the arm.', how: 'It can only give so much. Beyond that, a larger command makes no difference.', term: 'actuator', topic: 'motors-servos', now: (s) => `${Math.round(s.drive * 100)}% of its force` },
    { id: 'sensor', name: 'Angle sensor', purpose: 'Reports where the arm really is.', how: 'In small servos it is a turning resistor, in robots an encoder.', fails: 'If it fails, the controller may push with full force in the wrong direction. Good controllers check whether a value is plausible.', term: 'encoder', topic: 'encoders', now: (s) => (s.way === 'closed' ? n(s.angle) : 'Not used in an open loop') },
    { id: 'controller', name: 'Controller', purpose: 'Turns the error into a command.', how: 'Drive = P × error + I × sum of errors − D × speed.', topic: 'pid-control', now: (s) => `Error ${n(s.error)}, drive ${Math.round(s.drive * 100)}%` },
    { id: 'curve', name: 'Curve of the angle', purpose: 'Shows how well it works.', how: 'Look for three things: how fast it gets there, how far it swings past, and what error is left.', topic: 'control-systems' },
    { id: 'drive', name: 'Curve of the drive', purpose: 'Shows what the motor was told.', how: 'If it stays at the edge, the motor is too weak for the job.', topic: 'control-systems' },
  ],
  steps: [
    { title: 'Without looking', text: 'Open loop: the motor runs for as long as an empty arm would need, and then stops. But the arm is not empty, and it sinks.', set: { way: 'open' }, lit: ['arm', 'curve'] },
    { title: 'With a sensor', text: 'Closed loop: the angle is measured, compared and corrected all the time. The arm holds. But it stays a little below the goal.', lit: ['sensor', 'controller'], offer: ['weight'] },
    { title: 'Push harder', text: 'With more P the error gets smaller, but the arm swings past the goal and back several times.', set: { kp: 0.1 }, lit: ['curve'], offer: ['kp'] },
    { title: 'Calm down', text: 'D brakes when the arm is moving fast. It works like a hand on a swing door.', set: { kp: 0.1, kd: 0.012 }, lit: ['curve'], offer: ['kp', 'kd'] },
    { title: 'Remove the rest', text: 'I keeps adding up the small error that is left, until the motor pushes just enough to hold the weight.', set: { kp: 0.06, kd: 0.008, ki: 0.12 }, lit: ['curve', 'controller'], offer: ['ki'] },
    { title: 'A push', text: 'Someone knocks against the arm. The open loop would never recover. This one returns by itself.', set: { kp: 0.06, kd: 0.008, ki: 0.12, push: true }, lit: ['curve', 'drive'], offer: ['way', 'target', 'weight', 'kp', 'ki', 'kd'] },
  ],
})

const rover = define<Rover>({
  id: 'mobile-robot', size: [840, 410], Scene: RoverScene,
  look: 'A small robot from above, in a room with boxes. You drive it, and see what its sensors tell it.',
  together: 'Two wheels are enough for driving and steering: the same speed goes straight, different speeds make a curve. Three distance sensors look ahead. Encoders count how far each wheel has turned.',
  change: ['Turn on the spot: the two wheels run in opposite directions.', 'Drive towards a box, and watch the distance fall.', 'Switch the guard off, and nothing stops you from touching.'],
  limits: 'The robot reaches its speed at once, and its sensors are perfect. In reality wheels slip, so a position worked out from the encoders alone drifts away from the truth.',
  parameters: [{ key: 'go', name: 'Speed', type: 'range', value: 0, min: -30, max: 30, step: 5, show: (v) => `${v} cm/s` }, { key: 'turn', name: 'Turn', type: 'range', value: 0, min: -90, max: 90, step: 10, show: (v) => (v > 0 ? `${v}°/s left` : v < 0 ? `${-v}°/s right` : 'straight') }, { key: 'guard', name: 'Stop before obstacles', type: 'switch', value: true }],
  model: { kind: 'live', start: park, next: (s, p, dt) => roll(s, p as never, dt) },
  readings: (s) => [['Left wheel', `${s.left.toFixed(0)} cm/s`], ['Right wheel', `${s.right.toFixed(0)} cm/s`], ['Ahead', `${Math.round(s.see[1])} cm`], ['Facing', `${Math.round(((s.a % 360) + 360) % 360)}°`]],
  says: (s) => s.bumped ? 'It touches something. The wheels go on turning, so the encoders count a way that was never driven.' : s.held ? 'A sensor sees something closer than 12 cm, so the robot does not drive forward. Turn away or go back.' : s.left === 0 && s.right === 0 ? 'It stands still. Use the arrows in the drawing, or the sliders.' : Math.abs(s.left - s.right) < 0.1 ? 'Both wheels turn at the same speed: straight on.' : Math.abs(s.left + s.right) < 0.1 ? 'The wheels turn against each other: it turns on the spot.' : 'The wheels turn at different speeds: a curve towards the slower one.',
  legend: [{ tone: 'cyan', mark: 'dash', text: 'Distance sensor' }, { tone: 'rose', mark: 'dash', text: 'Something is close' }, { tone: 'violet', mark: 'line', text: 'The way so far' }],
  components: [
    { id: 'robot', name: 'Robot', purpose: 'Carries everything.', how: 'It is round, so it can turn on the spot without catching on anything.', topic: 'robot-anatomy', now: (s) => `At ${Math.round(s.x)}, ${Math.round(s.y)} cm` },
    { id: 'wheels', name: 'Two driven wheels', purpose: 'Drive and steer.', how: 'Speed forward is the average of both wheels. The difference between them, divided by their distance, is how fast it turns.', topic: 'robot-movement', now: (s) => `${s.left.toFixed(0)} and ${s.right.toFixed(0)} cm/s` },
    { id: 'distance', name: 'Distance sensors', purpose: 'Look for obstacles.', how: 'They send out light or sound and measure what comes back.', fails: 'Glass, black cloth or slanted walls can fool them.', topic: 'robot-sensors', now: (s) => `${s.see.map((d) => Math.round(d)).join(', ')} cm` },
    { id: 'encoders', name: 'Encoders', purpose: 'Count the turning of the wheels.', how: 'From both counts the robot can estimate where it is.', fails: 'If a wheel slips, the estimate is wrong from then on.', term: 'encoder', topic: 'encoders', now: (s) => `${Math.round(s.ticks[0])} and ${Math.round(s.ticks[1])}` },
  ],
  steps: [
    { title: 'Straight on', text: 'Both wheels turn at the same speed. Watch the counts of the encoders: they grow together.', set: { go: 20 }, lit: ['wheels', 'encoders'], offer: ['go'] },
    { title: 'On the spot', text: 'One wheel forward, the other one back. The robot turns without going anywhere.', set: { turn: 60 }, lit: ['wheels'], offer: ['turn'] },
    { title: 'A curve', text: 'Both forward, one a little faster. The robot follows part of a circle.', set: { go: 10, turn: -60 }, lit: ['wheels'], offer: ['go', 'turn'] },
    { title: 'Your turn', text: 'Drive to the marked area at the upper right. The robot stops by itself when something is too close. Switch that off if you dare.', set: {}, offer: ['guard', 'go', 'turn'] },
  ],
})

const kinematics = define<Reach>({
  id: 'arm-kinematics', calm: true, size: [890, 450], Scene: ReachScene,
  look: 'An arm with two joints, seen from the side. The ring is everything it can reach.',
  together: 'If you know the angles, you can work out where the hand is. That is easy, and has one answer. The other way round, from a place to the angles, there are usually two answers, and sometimes none.',
  change: ['Turn one joint, and the hand follows a circle.', 'Choose a place, and the angles are calculated for it.', 'Flip the elbow: another posture, the same place.'],
  limits: 'Two joints in one plane. An industrial arm has six, which makes the calculation much longer. Weight, speed and collisions are left out.',
  parameters: [{ key: 'way', name: 'Give it', type: 'choice', value: 'angles', options: [['angles', 'Angles'], ['place', 'A place']] }, ...([['one', 'Shoulder', 40, -20, 180], ['two', 'Elbow', 60, -150, 150]] as const).map(([key, name, value, min, max]) => ({ key, name, type: 'range' as const, value, min, max, show: (v: number) => `${v}°`, when: (p: Record<string, unknown>) => p.way === 'angles' })), ...([['px', 'Across', 120, -220, 220], ['py', 'Up', 100, -140, 220]] as const).map(([key, name, value, min, max]) => ({ key, name, type: 'range' as const, value, min, max, show: (v: number) => `${v} mm`, when: (p: Record<string, unknown>) => p.way === 'place' })), { key: 'up', name: 'Elbow on the other side', type: 'switch', value: false, when: (p) => p.way === 'place' }],
  model: { kind: 'still', state: (p) => reach(p.way as 'angles', p.one as number, p.two as number, p.px as number, p.py as number, p.up as boolean) },
  readings: (s) => [['Shoulder', `${s.q1.toFixed(1)}°`], ['Elbow', `${s.q2.toFixed(1)}°`], ['Hand', `${s.hand[0].toFixed(0)}, ${s.hand[1].toFixed(0)} mm`]],
  says: (s) => s.way === 'angles' ? 'From angles to a place: forward kinematics.' : s.ok ? 'From a place to angles: inverse kinematics. The other elbow would work too.' : 'This place is outside the ring. No angles exist for it, so the arm only points towards it.',
  legend: [{ tone: 'mint', mark: 'line', text: 'Upper arm' }, { tone: 'cyan', mark: 'line', text: 'Forearm' }, { tone: 'mint', mark: 'dash', text: 'Limits of what it can reach' }],
  components: [
    { id: 'shoulder', name: 'Shoulder', purpose: 'Moves the whole arm.', how: 'Its angle is measured from the ground.', topic: 'robot-anatomy', now: (s) => `${s.q1.toFixed(1)}°` },
    { id: 'elbow', name: 'Elbow', purpose: 'Folds and stretches the arm.', how: 'Its angle is measured from the direction of the upper arm. At 0° the arm is straight.', topic: 'robot-anatomy', now: (s) => `${s.q2.toFixed(1)}°` },
    { id: 'hand', name: 'Hand', purpose: 'Has to get to the right place.', how: 'Its place follows from both angles and both lengths.', topic: 'kinematics', now: (s) => `${s.hand[0].toFixed(0)}, ${s.hand[1].toFixed(0)} mm` },
    { id: 'area', name: 'Reach', purpose: 'Everything the hand can get to.', how: 'Fully stretched it is 210 mm away, fully folded 30 mm. In between lies the ring.', fails: 'Close to the edge, small movements of the hand need very fast joints. Robots avoid it.', topic: 'kinematics' },
    { id: 'sums', name: 'The calculation', purpose: 'Adds up the two pieces.', how: 'Each piece contributes its length times the cosine across, and times the sine upwards.', topic: 'kinematics' },
  ],
  steps: [
    { title: 'Two angles make a place', text: 'Turn the joints and watch the hand. The two lengths, seen from the side, simply add up.', lit: ['shoulder', 'elbow', 'hand'], offer: ['one', 'two'] },
    { title: 'A place needs angles', text: 'A robot is told where to go, not which angles to take. So it has to calculate backwards.', technical: 'cos q₂ = (x² + y² − a² − b²) ÷ 2ab, and then q₁ = atan2(y, x) − atan2(b sin q₂, a + b cos q₂).', set: { way: 'place' }, lit: ['hand', 'sums'], offer: ['px', 'py'] },
    { title: 'Two answers', text: 'The same place with the elbow on the other side. The robot picks the one that needs less movement, or that avoids an obstacle.', set: { way: 'place', up: true }, lit: ['elbow'], offer: ['up', 'px', 'py'] },
    { title: 'No answer', text: 'This place is too far away. A good program checks that before it moves.', set: { way: 'place', px: 200, py: 160 }, lit: ['area'], offer: ['way', 'px', 'py'] },
  ],
})

const encoderView = define<EncoderState>({
  id: 'encoder', size: [820, 340], Scene: EncoderScene,
  look: 'A disc with slots on the shaft of a motor, and two light barriers, A and B, that look through it.',
  together: 'Each slot that passes makes a pulse, and counting pulses gives the angle. The two barriers are a little apart, so one always changes before the other. Which one comes first tells the direction.',
  change: ['Turn faster, and the pulses come more quickly.', 'Turn backwards, and B changes before A. The counter runs down.'],
  limits: `A disc with ${SLOTS} slots, so that you can see them. Real ones have hundreds or thousands. The counter counts all four changes in each slot, so it sees ${SLOTS * 4} steps in a turn.`,
  parameters: [{ key: 'speed', name: 'Speed', type: 'range', value: 0.2, min: -0.5, max: 0.5, step: 0.05, show: (v) => `${v.toFixed(2)} turns/s` }],
  model: { kind: 'clock', state: (p, t) => encoder(p.speed as number, t), length: 20, rate: 1, loop: true, step: 0.05, show: (t) => `${t.toFixed(1)} s` },
  readings: (s) => [['Counter', String(s.count)], ['Really turned', `${s.degrees.toFixed(1)}°`], ['One step', `${360 / (SLOTS * 4)}°`]],
  says: (s) => s.speed === 0 ? 'It stands still, so nothing is counted.' : s.speed > 0 ? 'A changes first, then B: forward, count up.' : 'B changes first, then A: backward, count down.',
  legend: [{ tone: 'violet', mark: 'line', text: 'Light barrier A' }, { tone: 'amber', mark: 'line', text: 'Light barrier B' }],
  components: [
    { id: 'disc', name: 'Disc', purpose: 'Turns with the shaft.', how: 'Light passes through its slots and is blocked in between. Others use magnets instead of light.', term: 'encoder', topic: 'encoders' },
    { id: 'eyes', name: 'Two light barriers', purpose: 'See whether a slot is in front of them.', how: 'They stand a quarter of the way from one slot to the next apart, so their signals are shifted.', fails: 'Dust in a slot makes it miss a step.', topic: 'encoders', now: (s) => `A ${Number(s.a)}, B ${Number(s.b)}` },
    { id: 'signals', name: 'Signals', purpose: 'Carry both way and direction.', how: 'This pair is called a quadrature signal.', topic: 'encoders' },
    { id: 'count', name: 'Counter', purpose: 'Adds up steps.', how: 'In a microcontroller, a timer can do this without the core.', connects: 'After switching on it does not know where it is. Many machines first drive to a fixed point.', topic: 'timers-interrupts', now: (s) => String(s.count) },
  ],
  steps: [
    { title: 'Count the slots', text: 'Every slot that passes gives a pulse. Twelve pulses are one turn.', lit: ['disc', 'signals'] },
    { title: 'Which way?', text: 'With a single barrier you could not tell. With two, look at which one changes first.', set: { speed: -0.2 }, lit: ['eyes', 'signals'], offer: ['speed'] },
    { title: 'Fine steps', text: 'Counting every change of both signals gives four steps for each slot, here 7.5 degrees.', lit: ['count'], offer: ['speed'] },
  ],
})

const ultrasonic = define<Echo>({
  id: 'echo-distance', size: [780, 380], Scene: EchoScene,
  look: 'A distance sensor that works like a bat: it sends a short sound that you cannot hear, and waits for the echo.',
  together: 'Sound travels about 34 centimetres in a millisecond. The sensor measures how long the sound is on its way, there and back. Half of that time, multiplied by the speed of sound, is the distance.',
  change: ['Twice the distance, twice the time.', 'Cold air makes sound slower, so the sensor reads a little too much.', 'A slanted wall sends the echo somewhere else, and the obstacle becomes invisible.'],
  limits: 'One clean echo from a flat wall. The sensor assumes 343 metres a second, the speed at 20 °C. The angle beyond which no echo comes back depends on the sensor and the surface.',
  parameters: [{ key: 'cm', name: 'Distance', type: 'range', value: 120, min: 10, max: 180, step: 5, show: (v) => `${v} cm` }, { key: 'celsius', name: 'Air temperature', type: 'range', value: 20, min: -20, max: 40, show: (v) => `${v} °C` }, { key: 'tilt', name: 'Turn the wall', type: 'range', value: 0, min: 0, max: 45, step: 5, show: (v) => `${v}°` }],
  model: { kind: 'clock', state: (p, t) => echo(p.cm as number, p.celsius as number, p.tilt as number, t), length: 12, rate: 2.4, loop: true, step: 0.2, show: (t) => `${t.toFixed(1)} ms` },
  readings: (s) => [['There and back', `${s.back.toFixed(2)} ms`], ['Speed of sound', `${s.speed.toFixed(0)} m/s`], ['Sensor says', s.read === undefined ? 'nothing there' : `${s.read.toFixed(1)} cm`]],
  legend: [{ tone: 'cyan', mark: 'line', text: 'Sound on its way out' }, { tone: 'mint', mark: 'line', text: 'Echo' }, { tone: 'rose', mark: 'line', text: 'Echo that misses' }],
  components: [
    { id: 'sensor', name: 'Sensor', purpose: 'Sends and listens.', how: 'A small membrane swings 40,000 times a second for a moment. Another one listens.', topic: 'robot-sensors', now: (s) => (s.done ? (s.heard ? 'Has heard the echo' : 'Hears nothing') : 'Waiting') },
    { id: 'sound', name: 'Sound', purpose: 'Goes out and comes back.', how: 'It spreads like the light of a torch, so the sensor cannot tell exactly where the obstacle is.', topic: 'robot-sensors', now: (s) => (s.home === undefined ? 'On its way out' : 'On its way back') },
    { id: 'wall', name: 'Obstacle', purpose: 'Throws the sound back.', how: 'Hard and flat is best. Curtains swallow the sound.', fails: 'A slanted surface acts like a mirror at an angle.', topic: 'robot-sensors' },
    { id: 'time', name: 'Time', purpose: 'Is what is really measured.', how: 'A timer in the microcontroller starts with the pulse and stops with the echo.', topic: 'timers-interrupts', now: (s) => `${Math.min(s.t, s.back).toFixed(2)} ms` },
  ],
  steps: [
    { title: 'Shout and listen', text: 'A short sound goes out, hits the wall and comes back. The longer it takes, the further away the wall is.', lit: ['sensor', 'sound'] },
    { title: 'Halve it', text: 'The sound has to go there and back. Forgetting to divide by two is a classic mistake.', set: { cm: 60 }, lit: ['time'], offer: ['cm'] },
    { title: 'It depends on the air', text: 'At −20 °C sound is slower. The sensor does not know that, and reads a wall at 120 cm as 129.', set: { celsius: -20 }, lit: ['time', 'sensor'], offer: ['celsius'] },
    { title: 'Invisible', text: 'The wall stands at an angle. The echo goes elsewhere, and the sensor reports free space. That is why robots combine several kinds of sensors.', set: { tilt: 35 }, lit: ['wall', 'sound'], offer: ['tilt'] },
  ],
})

export const visualizations: Visualization[] = [motorBridge, pid, rover, kinematics, encoderView, ultrasonic, armModel]
