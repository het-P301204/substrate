import type { BankQuestion } from '../../types'

const right = (text: string, why: string) => ({ text, why, right: true as const })
const wrong = (text: string, why: string) => ({ text, why })

export default [
  // PID control
  { id: 'bank:pid-control.terms', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'match', prompt: 'What does each part of a PID controller look at?',
    pairs: [['P', 'the error at this moment'], ['I', 'the sum of all errors so far'], ['D', 'how quickly the value is changing']],
    why: 'P is about now, I about the past and D about where things are heading. That is why each of them cures something that the other two cannot.' },
  { id: 'bank:pid-control.tuning', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'order', prompt: 'Put the usual way to tune a controller by hand in order.',
    items: ['Make sure that the machine can be stopped at once', 'Set I and D to zero', 'Raise P until the machine begins to swing, then take some back', 'Raise D until the remaining swinging is gone', 'Raise I slowly until the last error disappears'],
    why: 'Changing one number at a time shows what it does. I comes last, because it brings back swinging that would be hard to tell from a wrong P.' },
  { id: 'bank:pid-control.buzz', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'trouble', prompt: 'An arm reaches its goal well, but its motor buzzes all the time, even at rest. What is the cause?',
    tests: [{ do: 'Set D to zero for a moment', shows: 'The buzzing stops. The arm overshoots a little' }, { do: 'Record the sensor while the arm is held still', shows: 'The reading jumps by one unit many times a second' }, { do: 'Measure the time between two calculations', shows: 'A steady millisecond' }],
    answers: [wrong('P is far too large', 'Then the arm would swing to and fro, and it would not stop when D is taken away.'), right('D reacts to the small jumps of the sensor', 'One unit within a thousandth of a second looks like a very high speed.'), wrong('The sum in I has grown too large', 'That gives one long overshoot after a pause, and no buzzing at rest.'), wrong('The calculation runs at an irregular rhythm', 'The rhythm was measured, and it is steady.')],
    why: 'D works on the change between two readings, so noise is enlarged by it. A low-pass filter on the slope, or a sensor that measures the speed directly, helps.' },
  { id: 'bank:pid-control.lost-sensor', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'diagram', prompt: 'A 3D printer heats its nozzle without end, although program and heater are in order. Failure of which box makes a loop do exactly this?', right: 'sensor',
    diagram: { label: 'The wanted value and the measured value go to a comparison. Its error goes to the controller, which drives a limiter, a heater and the nozzle. A temperature probe reports back to the comparison.', nodes: { goal: ['Wanted value', 0, 0, 'code'], compare: ['Comparison', 1, 0, 'code'], control: ['Controller', 2, 0, 'code'], limit: ['Limiter', 3, 0, 'code'], heater: ['Heater', 4, 0, 'matter'], nozzle: ['Nozzle', 4, 1, 'machines'], sensor: ['Temperature probe', 2, 1, 'matter'] }, links: ['goal>compare', 'compare>control: error', 'control>limit: order', 'limit>heater: 0 to 100%', 'heater>nozzle: heat', 'nozzle>sensor: warmth', 'sensor>compare: measured value'] },
    why: 'A probe that has fallen out reports “cold”. The controller does its duty and asks for full power for ever. A check for “no rise after some seconds” and a thermal fuse stop it.' },
  { id: 'bank:pid-control.smoother', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'truefalse', prompt: 'Smoothing the sensor heavily always makes a control loop calmer.', right: false,
    why: 'A smoothed reading arrives late. The loop then corrects what is already over, and a delay like that can make a calm loop swing.' },
  { id: 'bank:pid-control.windup', topic: 'pid-control', lesson: 'pid-control', level: 4, form: 'short', prompt: 'Why should the sum in the I term stand still while the output is already at its limit?',
    model: 'At the limit the machine cannot do more, however large the sum becomes. If it keeps growing, it has to be worked off again after the goal is passed, and until then the output stays high. The result is a large overshoot. Stopping the sum at the limit, or limiting the sum itself, prevents this.', must: ['the output cannot follow the growing sum', 'the sum has to be worked off afterwards', 'the result is overshoot'],
    why: 'This is called windup. It appears after every long phase at full power, such as heating up from cold.' },
  { id: 'bank:pid-control.bench', topic: 'pid-control', lesson: 'pid-control', level: 3, form: 'lab', experiment: 'pid-control', prompt: 'Tune the line follower on the bench. Find out what too much P looks like in the chart, and what P alone cannot do in a long curve.',
    why: 'Too much P makes the robot tremble. In a long curve it has to keep turning, and P turns only while there is an error, so the robot lags behind the line. A little I takes that rest away.' },

  // Topics that have no lesson yet
  { id: 'bank:kinematics.bench', topic: 'kinematics', level: 3, form: 'lab', experiment: 'kinematics', prompt: 'Calculate a circle from two wheel speeds and drive it on the bench. Find out what decides the radius: the speeds themselves, or their ratio.',
    why: 'If both wheels turn twice as fast, the robot draws the same circle in half the time. The radius follows from the ratio of the speeds and the distance between the wheels.' },
  { id: 'bank:encoders.distance', topic: 'encoders', level: 2, form: 'blanks', prompt: 'How far has the robot driven?',
    text: 'An encoder gives 20 pulses for each turn of a wheel whose circumference is 200 mm. After 50 pulses the wheel has rolled ___ mm, if it did not slip.', gaps: [['500']],
    why: '50 pulses are two and a half turns, and 2.5 × 200 mm is 500 mm. An encoder counts turns. It cannot notice that a wheel slips.' },
  { id: 'bank:control-systems.loops', topic: 'control-systems', level: 2, form: 'multi', prompt: 'Which of these machines work with a closed loop?',
    answers: [right('An oven that switches its heater by a thermostat', 'It measures the temperature and corrects.'), wrong('A toaster with a timer', 'It stops after a time, whatever the bread looks like.'), right('A cruise control that holds the speed uphill', 'It compares the speed with the wish and gives more power.'), wrong('Street lamps that are switched by a clock', 'They follow the clock, even on a dark afternoon.'), right('A servo that goes to an angle and stays there', 'A sensor inside reports the angle to a small controller.')],
    why: 'A closed loop measures the result and corrects it. An open one carries out its plan and never looks.' },
  { id: 'bank:control-systems.cause', topic: 'control-systems', level: 2, form: 'truefalse', prompt: 'A closed loop can correct a disturbance without knowing what caused it.', right: true,
    why: 'Wind, load or a weak battery all show up as a difference between the wish and the measurement. The loop only needs that difference.' },
  { id: 'bank:robot-sensors.bench', topic: 'robot-sensors', level: 2, form: 'lab', experiment: 'line-follower', prompt: 'Let the robot follow a line with its five light sensors. Find out why steering in proportion to the distance from the line is calmer than turning fully left or right.',
    why: 'Full turns always overshoot the line, so the robot zigzags. A small correction for a small distance brings it back without swinging.' },
] satisfies BankQuestion[]
