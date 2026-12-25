import { ask, ponder, right, wrong } from '@/content/write'
import type { RobotSetup } from '../../robotics/robot'
import { experiment, near, see } from '../write'

const setup = (code: string, world = 'open', more: Partial<RobotSetup> = {}): RobotSetup => ({ code, world, balance: 100, knobs: {}, ...more })
const knob = (name: string, value: number, max: number, step: number, min = 0) => ({ name, value, min, max, step })

const drive = `void setup() {
  robot.drive(150, 150);   // left wheel, right wheel
  delay(1500);
  robot.stop();
}

void loop() {
}
`
const straight = `void setup() {
  robot.drive(150, 150);
  delay(2500);
  robot.stop();
}

void loop() {
}
`
const corrected = `const int SPEED = 150;

void setup() {
  robot.resetTicks();
}

void loop() {
  long difference = robot.leftTicks() - robot.rightTicks();
  if (robot.leftTicks() < 260) {
    // the wheel that is behind gets more power
    robot.drive(SPEED - 3 * difference, SPEED + 3 * difference);
  } else {
    robot.stop();
  }
  delay(10);
}
`
const blind = `void setup() {
  Serial.begin(9600);
}

void loop() {
  float ahead = robot.distance();   // centimetres to the next thing
  Serial.println(ahead);
  robot.drive(130, 130);
  delay(50);
}
`
const avoid = `void setup() {
}

void loop() {
  if (robot.distance() < 25) {
    float left = robot.distance(80);
    float right = robot.distance(-80);
    if (left > right) robot.drive(-110, 110);
    else robot.drive(110, -110);
    delay(350);
  } else {
    robot.drive(130, 130);
  }
  delay(20);
}
`
const lineStart = `void setup() {
}

void loop() {
  int middle = robot.line(2);       // 0 is floor, 1000 is line
  int left = robot.line(1);
  int right = robot.line(3);

  robot.drive(80, 80);              // it does not look yet

  delay(10);
}
`
const lineDone = `void setup() {
}

void loop() {
  float where = robot.linePosition();   // -100 left, 100 right
  robot.drive(90 + where, 90 - where);
  delay(10);
}
`
const hold = `const float GOAL = 40;       // wanted distance to the wall, in cm

void setup() {
}

void loop() {
  float error = robot.distance() - GOAL;
  robot.plot("error", error);

  robot.drive(100, 100);     // this ignores the error
  delay(1500);
  robot.stop();
  while (true) {
    robot.plot("error", robot.distance() - GOAL);
    delay(50);
  }
}
`
const holdDone = `const float GOAL = 40;

void setup() {
}

void loop() {
  float error = robot.distance() - GOAL;
  robot.plot("error", error);
  float power = constrain(5 * error, -150, 150);
  robot.drive(power, power);
  delay(20);
}
`
const pid = `float last = 0;
float sum = 0;

void setup() {
}

void loop() {
  float error = robot.linePosition();
  sum = constrain(sum + error * 0.01, -50, 50);
  float change = (error - last) / 0.01;
  last = error;

  float turn = P * error + I * sum + D * change;
  robot.drive(SPEED + turn, SPEED - turn);

  robot.plot("error", error);
  delay(10);
}
`
const pidKnobs = (p: number, i: number, d: number, speed: number): RobotSetup['knobs'] => ({ P: knob('reacts to the error', p, 6, 0.1), I: knob('reacts to a lasting error', i, 3, 0.1), D: knob('reacts to change', d, 0.3, 0.005), SPEED: knob('forward power', speed, 230, 5, 40) })
const circle = `void setup() {
  robot.drive(LEFT, RIGHT);
}

void loop() {
  robot.drive(LEFT, RIGHT);
  delay(20);
}
`
/** Radius of the driven circle, from the real speeds of the wheels. */
const radius = ([l, r]: [number, number]) => (Math.abs(r - l) < 0.5 ? Infinity : Math.abs((7 * (r + l)) / (r - l)))

export default [
  experiment<'robot'>({
    id: 'two-wheels', sim: 'robot', start: setup(drive),
    intro: 'Two wheels, two motors, and a ball at the back that just slides along. There is no steering wheel. And yet this robot can go anywhere. All its steering lies in one thing: how fast the left wheel turns compared with the right.',
    background: ['Both wheels equally fast: straight on. One faster: a curve. Equally fast against each other: a turn on the spot.', 'robot.drive(left, right) takes values from −255 to 255. Negative means backwards.', 'delay() lets the last command go on for a while.'],
    objectives: ['Drive straight, turn and stop', 'Combine movements into a path', 'See that time is not the same as distance'],
    parts: ['A robot with two wheels', 'An open floor of 2.4 m by 1.6 m'],
    solution: setup('void setup() {\n  robot.drive(150, 150);\n  delay(2000);\n  robot.drive(-100, 100);      // turn on the spot\n  delay(935);\n  robot.drive(150, 150);\n  delay(2000);\n  robot.stop();\n}\n\nvoid loop() {\n}\n'),
    steps: [
      { text: 'Run the program. The robot drives for one and a half seconds, and stops.', when: (r) => r.travelled > 35 && r.time > 2.2 && Math.abs(r.speeds[0]) < 1 },
      { text: 'Make it turn left on the spot, instead of driving straight on.', hint: 'The left wheel goes backwards, the right one forwards: robot.drive(-100, 100).', when: (r) => r.a > 60 && r.travelled < 15 },
      { text: 'Drive a gentle curve to the right.', hint: 'The left wheel must be a little faster.', when: (r) => r.a < -40 && r.travelled > 40 },
      { text: 'Drive ahead, turn round, and come back to within 15 cm of the start.', hint: 'The robot has to turn by 180°. Try different times for the turn.', when: (r) => r.travelled > 80 && Math.hypot(r.x - 40, r.y - 80) < 15 && r.time > 3 },
    ],
    explanation: [
      { tex: 'v=\\frac{v_L+v_R}{2}\\qquad \\omega=\\frac{v_R-v_L}{b}', where: [['v_L,\\ v_R', 'speed of the left and right wheel'], ['b', 'distance between the wheels, 14 cm'], ['\\omega', 'how fast it turns']] },
      'The average of both wheels moves the robot forward, and the difference turns it. With opposite speeds the average is zero, and only the turning is left.',
      'Finding the time for a half turn took you some tries. A quarter of a second more, and the robot points elsewhere. That is no accident: the program does not know where the robot is. It only hopes. The next experiments do something about that.',
    ],
    simplified: 'The wheels never slip, and the floor is perfectly flat. The motors need about a tenth of a second to follow a new command.',
    challenges: [
      { text: 'Drive a square with sides of about 60 cm, and end near the start.', hint: 'A for loop with four rounds: ahead, then a quarter turn.', when: (r) => r.travelled > 180 && Math.hypot(r.x - 40, r.y - 80) < 25 && Math.abs(r.a) > 200 },
      { text: 'Drive a figure of eight.', when: (r) => r.travelled > 150 && Math.abs(r.a) < 60 && r.trail.some(([, y]) => y > 88) && r.trail.some(([, y]) => y < 72) },
    ],
    questions: [
      ask('q1', 'choice', 'The left wheel stands still, and the right one drives forwards. What does the robot do?', right('It turns left, around its left wheel', 'The standing wheel becomes the centre of the circle.'), wrong('It turns right', 'It turns towards the slower wheel.'), wrong('It turns on the spot', 'For that, both wheels have to move against each other.')),
      ask('q2', 'scenario', 'The same program makes the robot turn less far on carpet than on a hard floor. Why?', right('The carpet slows the wheels, and the program only counts time', 'It never measures how far the robot has turned.'), wrong('The program runs more slowly on carpet', 'The processor does not feel the floor.'), wrong('The carpet disturbs the radio', 'No radio is involved.')),
      ponder('q3', 'concept', 'Why do many robots use two driven wheels instead of a car’s steering?', 'It is simple, and they can turn on the spot. A car needs room for every turn, because its front wheels can only be steered so far. The disadvantage is that the third point of support has to slide or roll freely.'),
    ],
    see: [see('Predict a curve', '/lab/robotics/kinematics', 'Calculate the circle before you drive it.')],
  }),
  experiment<'robot'>({
    id: 'motor-speed', sim: 'robot', start: setup(straight, 'open', { balance: 90 }), solution: setup(corrected, 'open', { balance: 90 }),
    intro: 'You tell both motors the same, and the robot drives a curve. No two motors are alike, and this right one is a little weaker. You could guess a correction. Or you could count the turns of the wheels, and let the robot correct itself.',
    background: ['A command such as 150 sets how hard a motor is driven, not how fast it turns.', 'An [[encoder]] on each wheel counts small steps as it turns.', 'If both wheels have made the same number of steps, the robot has driven straight.'],
    objectives: ['See the difference between a command and its result', 'Read encoders', 'Correct one wheel by the other'],
    parts: ['A robot whose right motor has 90% of the strength', 'Encoders with 40 steps for each turn of a wheel'],
    steps: [
      { text: 'Run the program. The robot should drive straight, and drifts to the right. Look at the two wheel counts.', when: (r) => r.travelled > 60 && r.a < -15 },
      { text: 'Correct it by hand: give the left motor less power, until the heading stays within 3° of zero.', hint: 'If the right one has 90%, give the left one 90% too: 135 instead of 150.', when: (r) => r.travelled > 60 && Math.abs(r.a) < 3 && r.time > 1.5 },
      { text: 'Now let the program correct itself. Compare leftTicks() with rightTicks() in loop(), and give more power to the wheel that is behind. The heading should end within 6° of zero.', hint: 'Start with a factor of 3, and raise it if the robot still drifts: long difference = robot.leftTicks() - robot.rightTicks(); and then robot.drive(150 - 3 * difference, 150 + 3 * difference);', when: (r, c) => /Ticks/.test(c.code) && r.travelled > 60 && Math.abs(r.ticks[0] - r.ticks[1]) <= 4 && Math.abs(r.a) < 6 },
      { text: 'Test it: set the strength of the right motor to 75%, and run it again. It drifts by about 15°, instead of turning in a circle, without any change in the program.', when: (r, c) => c.balance <= 76 && /Ticks/.test(c.code) && r.travelled > 60 && Math.abs(r.a) < 16 },
    ],
    explanation: [
      'The correction by hand was right for this motor, today. Tomorrow the battery is weaker, or a hair is caught in the axle, and it is wrong again. The second program does not care why a wheel is behind. It sees that it is, and helps.',
      'The factor 3 in front of the difference says how hard to correct. With 0.5 the robot would react lazily, and with 30 it would jerk from side to side. With a very weak motor a small lag remains, because the correction only pushes while there is a difference. Choosing that number well is the beginning of control engineering.',
      { tex: 's=\\frac{n}{40}\\cdot 2\\pi r', where: [['n', 'counted steps'], ['r', 'radius of the wheel, 3.2 cm'], ['s', 'distance driven']] },
      'Encoders also tell you the distance. One step is half a centimetre here. So a program can say “drive one metre” instead of “drive for two and a half seconds”.',
    ],
    simplified: 'The encoders never miss a step, and the wheels never slip. On a smooth floor real wheels do slip, and then the count says more than was driven.',
    challenges: [
      { text: 'Drive exactly 100 cm, within 3 cm, by counting steps.', hint: 'One turn of the wheel is about 20.1 cm. So 100 cm are about 199 steps. The robot rolls on a little.', when: (r, c) => /Ticks/.test(c.code) && near(r.travelled, 100, 0.03) && Math.abs(r.speeds[0]) < 0.5 },
      { text: 'Use robot.heading() instead of the encoders to drive straight.', when: (r, c) => /heading/.test(c.code) && c.balance <= 92 && r.travelled > 60 && Math.abs(r.a) < 6 },
    ],
    questions: [
      ask('q1', 'choice', 'What does an encoder measure?', right('How far a wheel has turned', 'From that, distance and speed can be worked out.'), wrong('How much current the motor takes', 'That needs a current sensor.'), wrong('Where the robot is in the room', 'It only knows about its own wheel.')),
      ask('q2', 'scenario', 'After ten metres of driving straight by encoder, the robot is half a metre to the side. How can that be?', right('Small errors add up: a slip here, a wheel a little larger there', 'Whoever only counts their own steps loses their way in time. Something outside is needed to look at now and then.'), wrong('The encoders count too slowly', 'They count every step.'), wrong('The program has a mistake', 'Even a perfect program cannot see what the encoders do not measure.')),
      ponder('q3', 'concept', 'Why does a motor turn more slowly uphill, although the command stays the same?', 'The command sets the voltage. A loaded motor needs more current for more force, and less voltage is left to turn it. Only somebody who measures the speed can make up for it.'),
    ],
    see: [see('Close a feedback loop', '/lab/robotics/feedback-loop', 'The idea behind the correction.')],
  }),
  experiment<'robot'>({
    id: 'obstacle-robot', sim: 'robot', start: setup(blind, 'wall'), solution: setup(avoid, 'boxes'),
    intro: 'The robot drives into the wall, and goes on pushing, because nobody told it about walls. It has a sensor that measures how far the next thing is. All that is missing is a question: is it too close? With one “if”, a machine that obeys becomes a machine that reacts.',
    background: ['An ultrasonic sensor sends a click, and waits for the echo. Sound needs about 58 microseconds for one centimetre there and back.', 'robot.distance() returns centimetres, up to 200.', 'With an angle, such as robot.distance(80), the sensor looks to the side.'],
    objectives: ['Turn a measurement into a decision', 'Choose a safe distance', 'Let the robot find its own way'],
    parts: ['A robot with an ultrasonic sensor', 'A wall, and later a room with boxes'],
    steps: [
      { text: 'Run the program, and watch the numbers in the output shrink until it bumps.', when: (r) => r.bumps >= 1 && r.serial.length > 20 },
      { text: 'Make the robot stop when something is closer than 25 cm.', hint: 'if (ahead < 25) { robot.stop(); } else { robot.drive(130, 130); }', when: (r, c) => /if/.test(c.code) && r.bumps === 0 && r.travelled > 60 && Math.abs(r.speeds[0]) < 1 && r.distance < 40 },
      { text: 'Instead of stopping, let it turn away for a short time, and then go on.', hint: 'robot.drive(-110, 110); delay(400);', when: (r) => r.bumps === 0 && r.travelled > 200 && Math.abs(r.a) > 60 },
      { text: 'Change the floor to “Room with boxes”, and let it drive for 20 seconds without a bump.', hint: 'If it bumps at the side, look left and right before turning, and turn to where there is more room.', when: (r, c) => c.world === 'boxes' && r.time >= 20 && r.bumps === 0 && r.travelled > 250 },
    ],
    explanation: [
      'The program repeats three things: look, decide, act. It does so about twenty times a second, and that is what makes it seem alive. A robot that looks only once a second drives 30 cm blindly in between.',
      { tex: 'd_{safe}>v\\cdot t_{react}+d_{brake}', where: [['v', 'speed of the robot'], ['t_{react}', 'time until the next measurement'], ['d_{brake}', 'how far it rolls on']] },
      'Twenty-five centimetres are generous for this speed. Drive faster, and the time to the next look and the way it rolls on eat them up. Self-driving cars do the same sum, with larger numbers.',
      'The sensor only looks ahead, in a narrow cone. What stands beside the robot, it does not see. That is why it can still bump into a corner. Better robots have more eyes, or keep a map.',
    ],
    simplified: 'Every wall gives a clean echo. In reality, smooth walls at an angle send the sound away, soft cushions swallow it, and the sensor thinks that the way is free.',
    challenges: [
      { text: 'Reach the green goal in the room with boxes, without a bump.', when: (r, c) => c.world === 'boxes' && r.arrived && r.bumps === 0 },
      { text: 'Slow down gently when something comes closer, instead of turning at full speed.', hint: 'Let the power depend on the distance.', when: (r, c) => /map\s*\(|\*/.test(c.code.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')) && r.speeds.every((v) => v > -1) && r.bumps === 0 && r.travelled > 100 },
    ],
    questions: [
      ask('q1', 'choice', 'Why must the robot measure again and again?', right('The world changes while it drives', 'A measurement is only true for the moment in which it was made.'), wrong('The sensor forgets its value', 'The program could keep it. It would just be out of date.'), wrong('To save the battery', 'Measuring costs energy.')),
      ask('q2', 'scenario', 'A cleaning robot finds walls easily, and keeps bumping into the thin legs of chairs. Why?', right('Thin, round legs send back very little echo, and may lie outside the cone', 'So good robots also have a bumper that notices a touch.'), wrong('Chairs move away', 'If they did, there would be no bump.'), wrong('Wood swallows all sound', 'Wooden walls are found without trouble.')),
      ponder('q3', 'concept', 'What is a trap in which this robot could be caught for ever?', 'A corner in which it turns left, sees the other wall, turns right, sees the first one, and so on. It has no memory of what it has just tried. A counter, a random turn, or always turning in the same direction gets it out.'),
    ],
    see: [see('How sensors work', '/learn/how-sensors-work', 'From an echo to a number.'), see('Follow a line', '/lab/robotics/line-follower', 'React with a little more feeling.')],
  }),
  experiment<'robot'>({
    id: 'line-follower', sim: 'robot', start: setup(lineStart, 'line'), solution: setup(lineDone, 'line'),
    intro: 'Robots in warehouses once followed lines on the floor, and some still do. This one has five little eyes underneath that tell light from dark. It sees nothing else of the world, no room and no curve ahead. That is enough for a whole lap, if it reacts in the right way.',
    background: ['Each line sensor shines at the floor, and measures how much comes back. Dark means line.', 'If the line is under the left sensors, the robot has drifted to the right, and must steer left.', 'robot.linePosition() sums up all five: −100 is far left, 0 is the middle, 100 is far right.'],
    objectives: ['Turn sensor values into steering', 'Compare hard and soft reactions', 'Drive a whole lap'],
    parts: ['A robot with five line sensors', 'A floor with a closed line'],
    steps: [
      { text: 'Run the program. The robot drives straight on, and leaves the line at the first curve.', when: (r) => r.offLine > 8 },
      { text: 'Let it steer: if the left sensor is dark, turn left. If the right one is dark, turn right. Otherwise go straight. Get at least a quarter of a lap.', hint: 'if (left > 500) robot.drive(40, 100); else if (right > 500) robot.drive(100, 40); else robot.drive(80, 80);', when: (r, c) => /if|linePosition/.test(c.code) && r.laps > 0.25 && r.offLine < 5 },
      { text: 'Drive a whole lap.', when: (r) => r.laps >= 1 && r.offLine < 6 },
      { text: 'Now steer softly with robot.linePosition(): the further away the line, the stronger the turn. The middle sensor should stay within 1.5 cm of the line.', hint: 'robot.drive(90 + where, 90 - where);', when: (r, c) => /linePosition/.test(c.code) && r.laps >= 0.6 && r.offLine < 1.5 },
    ],
    explanation: [
      'The first way knows three commands: left, right and straight. So the robot zigzags along the line, always too much or too little. It is called on-off control, and an old oven works like that.',
      'The second way asks how far the line is off, and answers in proportion. A small error gets a small correction. Hence the calm ride. It is the P in PID, and often it is all you need.',
      'If the robot loses the line, all sensors see bright floor. linePosition() then reports the side on which the line was last seen, so the robot turns back towards it. A little memory makes all the difference.',
    ],
    simplified: 'The line is perfectly dark, the floor perfectly bright, and the edge between them soft. In reality sunlight, dirt and shiny floors disturb the sensors, and they have to be calibrated first.',
    challenges: [
      { text: 'Drive a lap in less than 14 seconds.', hint: 'More speed needs a stronger correction.', when: (r) => r.laps >= 1 && r.time / r.laps < 14 && r.offLine < 8 },
      { text: 'Follow the line with the middle sensor alone, by following its edge.', hint: 'Half dark, 500, is your goal. Darker means turn one way, brighter the other.', when: (r, c) => /line\(2\)/.test(c.code) && !/line\([0134]\)|linePosition/.test(c.code) && r.laps > 0.5 },
    ],
    questions: [
      ask('q1', 'choice', 'The line is under the right sensors. What must the robot do?', right('Turn right', 'The line lies to its right, so it has to go there.'), wrong('Turn left', 'Then it would lose the line altogether.'), wrong('Stop', 'It would be safe, and never arrive.')),
      ask('q2', 'scenario', 'At a low speed the robot follows perfectly. At a high speed it swings from side to side and flies off. Why?', right('It moves so far between two reactions that every correction comes too late', 'The same reaction, at a higher speed, becomes an overreaction.'), wrong('The sensors get blind at high speed', 'They measure just as well.'), wrong('The motors turn the wrong way', 'They do what they are told, only late.')),
      ponder('q3', 'concept', 'Why are five sensors better than one?', 'One sensor says dark or bright. It cannot tell on which side the line has gone. With five, the robot knows the side and the distance, and has more time before it loses the line altogether.'),
    ],
    see: [see('Tune a PID controller', '/lab/robotics/pid-control', 'The same line, faster and calmer.')],
  }),
  experiment<'robot'>({
    id: 'feedback-loop', sim: 'robot', start: setup(hold, 'wall'), solution: setup(holdDone, 'wall'),
    intro: '“Drive for one and a half seconds, then you will be there.” That is a hope. “Drive until you are there” is a plan. The difference between the two is a loop that measures, compares and corrects. It is in every thermostat, every hard disk, and every hand that reaches for a cup.',
    background: ['The error is the difference between where you are and where you want to be.', 'Open loop: act without looking. Closed loop: act on the error, again and again.', 'robot.plot() draws a value on a chart, so you can see the error over time.'],
    objectives: ['Compare open and closed loops', 'Write a proportional controller', 'Read a chart of the error'],
    parts: ['A robot in front of a wall', 'The goal: 40 cm from the wall'],
    steps: [
      { text: 'Run the program. It drives for a fixed time, and stops somewhere. Read the error on the chart.', when: (r) => r.time > 2.5 && Math.abs(r.distance - 40) > 5 && Math.abs(r.speeds[0]) < 1 },
      { text: 'Close the loop: remove the fixed times, and let the power depend on the error.', hint: 'Keep the two lines with error and plot. Replace everything below them in loop() with robot.drive(5 * error, 5 * error); and delay(20);', when: (r, c) => /\*\s*error|error\s*\*/.test(c.code) && Math.abs(r.distance - 40) < 9 && r.time > 3 },
      { text: 'Disturb it: set the strength of the right motor to 85%, and run again. It gets a little crooked, and still finds its distance.', when: (r, c) => c.balance <= 86 && /\*\s*error|error\s*\*/.test(c.code) && Math.abs(r.distance - 40) < 12 && r.time > 3 },
      { text: 'Make the factor very large: write 60 * error. What does the chart look like now?', when: (r, c) => /(\d{2,})\s*\*\s*error|error\s*\*\s*(\d{2,})/.test(c.code) && Number((c.code.match(/(\d{2,})\s*\*\s*error/) ?? c.code.match(/error\s*\*\s*(\d{2,})/))?.[1]) >= 40 && r.time > 3 },
    ],
    explanation: [
      { tex: 'u=K_p\\cdot e\\qquad e=\\text{measured}-\\text{wanted}', where: [['u', 'power of the motors'], ['K_p', 'how strongly it reacts'], ['e', 'the error']] },
      'Far from the goal the error is large, and the robot drives fast. Close to it, the error shrinks and so does the speed. If it is too close, the error becomes negative, and it drives backwards. The same line of code does all of this.',
      'It stops a few centimetres short of the goal. There the power has become so small that it no longer overcomes friction. A controller of this kind always leaves a small error behind. The I in PID removes it.',
      'With a very large factor, the robot shoots past the goal, turns round, and shoots past it again. It reacts to what was true a moment ago. Every loop with a delay has a limit to how strongly it may react.',
    ],
    simplified: 'The wall stands still, and the measurement is good to a few millimetres. Friction is a hard limit here: below a power of 30, a wheel does not move at all.',
    challenges: [
      { text: 'Get within 2 cm of the goal, and stay there for a while.', hint: 'A larger factor makes the dead zone smaller. Or add a fixed 30 in the direction of the error.', when: (r) => Math.abs(r.distance - 40) < 2 && r.time > 4 && Math.abs(r.speeds[0]) < 6 },
      { text: 'Let the robot start by driving away from the wall, by setting the goal to 175 cm.', when: (r, c) => /GOAL\s*=\s*1[78][0-9]/.test(c.code) && Math.abs(r.distance - Number(c.code.match(/GOAL\s*=\s*(\d+)/)?.[1])) < 12 && r.time > 2 },
    ],
    questions: [
      ask('q1', 'choice', 'Which of these is an open loop?', right('A toaster with a timer', 'It never looks at the bread.'), wrong('A fridge that holds 5 °C', 'It measures, and switches its compressor on and off.'), wrong('A cyclist who keeps their balance', 'They sense every tilt, and correct it.')),
      ask('q2', 'scenario', 'You turn the shower warmer, nothing happens, you turn further, and suddenly it is scalding. What went wrong?', right('You reacted again before the first change had arrived', 'The pipe is a delay. Whoever reacts too strongly in a loop with a delay makes it swing.'), wrong('The tap is broken', 'It did what you asked, only later.'), wrong('The water was too cold at first', 'That was the reason to turn, and not the reason for the burn.')),
      ponder('q3', 'concept', 'Why does the closed loop also cope with a weaker motor?', 'It does not care how the robot moves, only where it is. If the motor is weaker, the error shrinks more slowly, and the command stays large for longer. The loop corrects what it never had to know about.'),
    ],
    see: [see('Tune a PID controller', '/lab/robotics/pid-control', 'What comes after P.'), see('Move a servo', '/lab/microcontroller/servo', 'A closed loop you can buy.')],
  }),
  experiment<'robot'>({
    id: 'pid-control', sim: 'robot', start: setup(pid, 'line', { knobs: pidKnobs(0.5, 0, 0, 130) }), solution: setup(pid, 'line', { knobs: pidKnobs(2, 0.2, 0.05, 130) }),
    intro: 'Three letters keep drones level, car speeds steady and chemical plants from boiling over. P looks at the error now, I at how long it has lasted, D at where it is heading. This time you leave the program alone. You turn the knobs while the robot drives, and learn to feel what each of them does.',
    background: ['P: the larger the error, the stronger the reaction.', 'I: adds up the error over time, and slowly removes what P leaves behind.', 'D: brakes when the error is changing quickly, and calms the swinging.'],
    objectives: ['See the effect of each part on a chart', 'Tune a controller step by step', 'Recognise too much of each'],
    parts: ['A robot on the line, with a finished PID program', 'Four knobs that work while it drives'],
    steps: [
      { text: 'Run it. With P at 0.5 it reacts too weakly, and cuts through the curves or loses the line. Raise P until it follows.', hint: 'Somewhere between 1 and 2.', when: (r, c) => c.knobs.P?.value >= 0.9 && r.laps > 0.3 && r.offLine < 2.5 && r.time > 4 },
      { text: 'Now raise P to 6. The chart begins to tremble: the robot overreacts.', when: (r, c) => c.knobs.P?.value >= 5.5 && (c.knobs.D?.value ?? 1) < 0.02 && (r.plots.error?.length ?? 0) > 80 },
      { text: 'Set P back to about 2, and add a little D, around 0.05. Then raise the speed to 180 or more, and keep it on the line for half a lap.', when: (r, c) => c.knobs.D?.value >= 0.02 && c.knobs.SPEED?.value >= 180 && r.offLine < 3 && r.laps > 0.5 && r.time > 4 },
      { text: 'Add a little I, and find the calmest ride you can: less than 1.2 cm off the line, with P at 4 or below and a speed of at least 130.', when: (r, c) => c.knobs.I?.value > 0 && c.knobs.P?.value <= 4 && c.knobs.SPEED?.value >= 130 && r.offLine < 1.2 && r.laps > 0.5 && r.time > 5 },
    ],
    explanation: [
      { tex: 'u=K_p\\,e+K_i\\int e\\,dt+K_d\\,\\frac{de}{dt}', where: [['K_p e', 'the present'], ['K_i\\int e\\,dt', 'the past'], ['K_d\\,de/dt', 'a guess at the future']] },
      'In a long curve, P alone always lags a little behind. The robot has to keep turning, and P only turns if there is an error. I sees that the error does not go away, and pushes harder bit by bit.',
      'D looks at the slope. If the error is shrinking fast, D already brakes before the goal is reached. Too much D reacts to every tiny jitter of the sensors, and makes the robot nervous.',
      'A common recipe: first only P, until it just begins to swing, then half of that. Then D against the swinging. I last, and as little as possible. In the program, the sum is limited, so that I cannot build up without end while the robot is off the line. This is called anti-windup.',
    ],
    simplified: 'The program reacts exactly every 10 milliseconds, and the sensors have hardly any noise. With real noise, D is usually smoothed first.',
    challenges: [
      { text: 'Drive two laps at a speed of 200 or more, without going more than 3 cm off.', when: (r, c) => c.knobs.SPEED?.value >= 200 && r.laps >= 2 && r.offLine < 3 },
      { text: 'Make the right motor 80% as strong. Which of the three letters helps against that?', hint: 'It is an error that stays.', when: (r, c) => c.balance <= 80 && c.knobs.I?.value > 0 && r.laps > 0.5 && r.offLine < 2 },
    ],
    questions: [
      ask('q1', 'choice', 'The robot swings around the line in ever larger movements. What do you do first?', right('Lower P, or add some D', 'It overreacts. Less push, or more braking.'), wrong('Raise I', 'I makes swinging worse, because it reacts late.'), wrong('Raise P, so that it reacts faster', 'That would make it worse.')),
      ask('q2', 'scenario', 'A heater with P control alone holds 19.4 °C, although 20 °C is set. Why?', right('It needs some error to heat at all', 'At exactly 20 °C it would switch off, and the room would cool. So it settles a little below. The integral part would remove the rest.'), wrong('The sensor is wrong', 'Possible, but this happens with a perfect sensor too.'), wrong('The heater is too strong', 'Then it would overshoot, and not stay below.')),
      ponder('q3', 'concept', 'Why does a controller tuned for an empty robot misbehave when it carries a heavy load?', 'The load makes it slower to start and to stop. The same reaction now comes too late compared with the movement, and the robot swings. Controllers are always tuned for a certain machine. Some adapt by themselves.'),
    ],
    see: [see('Close a feedback loop', '/lab/robotics/feedback-loop', 'P on its own.')],
  }),
  experiment<'robot'>({
    id: 'kinematics', sim: 'robot', start: setup(circle, 'open', { knobs: { LEFT: knob('power of the left wheel', 80, 255, 1, -255), RIGHT: knob('power of the right wheel', 160, 255, 1, -255) } }), solution: setup(circle, 'open', { knobs: { LEFT: knob('power of the left wheel', 92, 255, 1, -255), RIGHT: knob('power of the right wheel', 148, 255, 1, -255) } }),
    intro: 'If you know how fast each wheel turns, you know everything about the path: the circle, its centre, and where the robot will be in three seconds. No sensor is needed for that, only geometry. This branch of mechanics is called kinematics: movement, without asking about forces.',
    background: ['With two steady wheel speeds, the robot always drives on a circle.', 'The centre of the circle lies on the line through both wheels.', 'A straight line is a circle with an infinite radius.'],
    objectives: ['Calculate a radius from two speeds', 'Choose speeds for a wanted circle', 'Predict a position'],
    parts: ['A robot with two knobs for its wheels', 'The dashed circle that the calculation predicts'],
    steps: [
      { text: 'Run the program. The right wheel is twice as fast as the left. The robot follows the dashed circle, whose radius is 21 cm.', when: (r) => near(radius(r.speeds), 21, 0.05) && r.time > 1.5 },
      { text: 'Set the left wheel to 0. The circle shrinks to 7 cm, half the distance between the wheels.', when: (r) => near(radius(r.speeds), 7, 0.08) && Math.abs(r.speeds[0]) < 2 && r.time > 0.5 },
      { text: 'Find two values for a circle of 30 cm.', hint: '30 = 7 × (right + left) / (right − left). For example, left 92 and right 148.', when: (r) => near(radius(r.speeds), 30, 0.05) && Math.abs(r.speeds[0]) > 8 },
      { text: 'Let the robot turn right on a circle of the same size.', when: (r) => near(radius(r.speeds), 30, 0.05) && r.speeds[0] > r.speeds[1] },
    ],
    explanation: [
      { tex: 'R=\\frac{b}{2}\\cdot\\frac{v_R+v_L}{v_R-v_L}\\qquad \\omega=\\frac{v_R-v_L}{b}', where: [['R', 'radius, measured to the middle of the axle'], ['b', 'distance between the wheels, 14 cm'], ['\\omega', 'how fast it turns, in radians per second']] },
      'In the time in which the outer wheel makes its larger circle, the inner one makes a smaller one. Their speeds are in the same proportion as their distances to the centre. That is the whole secret of the formula.',
      'Only the ratio of the speeds decides the circle. Twice as fast on both sides is the same path, driven in half the time.',
      'The sum also works backwards. A robot that wants to go somewhere calculates the speeds it needs. That is called inverse kinematics. For an arm with six joints it fills pages. For two wheels it fits on one line.',
    ],
    simplified: 'The wheels roll without slipping, and the command turns into speed in proportion. Below 30 a wheel stands still. A heavy, fast robot would drift outwards, and then forces matter as well.',
    challenges: [
      { text: 'Predict where the robot will be after exactly half a circle of 30 cm, and check it on the grid. One square is 20 cm.', when: (r) => near(radius(r.speeds), 30, 0.06) && Math.abs(Math.abs(r.a) - 180) < 12 },
      { text: 'Make a circle whose centre lies between the wheels, but not in the middle.', hint: 'The wheels must turn against each other, at different speeds.', when: (r) => r.speeds[0] * r.speeds[1] < 0 && radius(r.speeds) > 1 && radius(r.speeds) < 6 },
    ],
    questions: [
      ask('q1', 'choice', 'The left wheel does 20 cm/s, the right one 20 cm/s. What is the radius?', right('Infinite: the robot drives straight on', 'The difference is zero, and dividing by zero says that there is no circle.'), wrong('Zero', 'That would be a turn on the spot, with opposite speeds.'), wrong('14 cm', 'That is the distance between the wheels.')),
      ask('q2', 'scenario', 'You want to turn faster on the same circle. What do you change?', right('Multiply both speeds by the same factor', 'The ratio stays the same, and so does the circle.'), wrong('Only the outer wheel', 'Then the circle becomes tighter.'), wrong('Only the inner wheel', 'Then the circle becomes wider.')),
      ponder('q3', 'practice', 'A robot with wheels 20 cm apart drives with 10 and 30 cm/s. What are its radius and its time for a full circle?', 'R = 10 × 40 / 20 = 20 cm. It turns at (30 − 10) / 20 = 1 radian per second, so a full circle of 2π takes about 6.3 seconds.'),
    ],
    see: [see('Move a two-wheeled robot', '/lab/robotics/two-wheels', 'The same movements, by feeling.')],
  }),
]
