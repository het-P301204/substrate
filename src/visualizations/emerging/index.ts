import { define, type Frame, type Visualization } from '../types'
import { learn, LOST, STEPS, type LearnState } from './models'
import { LearnScene, show } from './scenes'

const error = (v: number) => (v < 0.005 ? '0.00' : show(v))
const say = (x: LearnState): string => {
  if (!x.step) return `The start. The line guesses ${x.errors.map((e) => `${show(Math.abs(e))} minutes too ${e < 0 ? 'little' : 'much'}`).join(' and ')}. The average squared error is ${error(x.loss)}.`
  const last = x.run[x.step - 1].loss
  if (x.loss >= LOST) return `Step ${x.step}: the line has left the picture. Every step jumps over the valley and lands higher on the other side.`
  return `Step ${x.step}: w is now ${show(x.w)} and b is ${show(x.b)}. The error ${Math.abs(last - x.loss) < 0.005 ? 'hardly changes any more' : `${x.loss < last ? 'falls' : 'rises'} from ${error(last)} to ${error(x.loss)}`}.`
}
const frames = (rate: number, w: number): Frame<LearnState>[] => learn(rate, w).map((state) => ({ state, text: say(state), lit: state.step ? ['weights', 'curve'] : ['errors'] }))

const learningLine = define<LearnState>({
  id: 'learning-line', size: [860, 420], Scene: LearnScene,
  look: 'Two trips of a courier, and a line that is meant to predict how long a trip takes. On the right you see how wrong the line is after each step.',
  together: 'The line has two numbers. After each guess, both are moved a little in the direction that makes the error smaller. How far they move is decided by the size of the error and by the learning rate. Nobody tells the program the right numbers.',
  change: ['A small learning rate: safe, and slow.', 'A larger one: quicker, until it begins to swing.', 'More than about 0.17, and every step makes things worse.', 'Another start: a different way to the same line.'],
  limits: 'One line, two numbers and two examples without noise, calculated exactly. Real models have millions of numbers, take a few examples at a time, and have no single best answer that is reached for certain.',
  parameters: [
    { key: 'rate', name: 'Learning rate', type: 'range', value: 0.05, min: 0.01, max: 0.2, step: 0.01, show: (v) => v.toFixed(2) },
    { key: 'w', name: 'Weight at the start', type: 'range', value: 1, min: -1, max: 5, step: 0.5, show: (v) => v.toFixed(1).replace('-', '−') },
  ],
  model: { kind: 'frames', frames: (p) => frames(p.rate as number, p.w as number), pace: 700 },
  readings: (x) => [['Step', `${x.step} of ${STEPS}`], ['Average squared error', error(x.loss)], ['Guess for 2 km', `${show(x.w * 2 + x.b)} min`]],
  legend: [{ tone: 'cyan', mark: 'dot', text: 'Real trips' }, { tone: 'violet', mark: 'line', text: 'What the model believes' }, { tone: 'rose', mark: 'dash', text: 'Error of one guess' }, { tone: 'amber', mark: 'line', text: 'Error over the steps' }],
  components: [
    { id: 'trips', name: 'The examples', purpose: 'Say how it really was.', how: '1 km took 5 minutes, and 3 km took 9. The model never sees anything else.', connects: 'Every guess is compared with them.', fails: 'With wrong or one-sided examples, the model learns the wrong thing faithfully.', topic: 'machine-learning-basics' },
    { id: 'line', name: 'The model', purpose: 'Predicts the minutes for any distance.', how: 'Minutes = w × kilometres + b. The weight w tilts the line, and the bias b moves it up and down.', topic: 'machine-learning-basics', now: (x) => `For 2 km it says ${show(x.w * 2 + x.b)} minutes` },
    { id: 'errors', name: 'The errors', purpose: 'Show how far each guess is off.', how: 'The distance from the line to the real trip. Squared, so that large errors count much more, and averaged.', connects: 'They decide the direction and the length of the next step.', now: (x) => x.errors.map((e) => `${show(e)} min`).join(' and ') },
    { id: 'weights', name: 'The two numbers', purpose: 'They are all that the model knows.', how: 'Before training they are arbitrary. After it they are stored, and used without any further learning.', now: (x) => `w = ${show(x.w)}, b = ${show(x.b)}` },
    { id: 'rate', name: 'Learning rate', purpose: 'Decides how long a step is.', how: 'The gradient says which way is downhill and how steep it is. The learning rate, chosen by a person, says how far to go.', fails: 'Too small wastes time. Too large never arrives.', topic: 'machine-learning-basics' },
    { id: 'curve', name: 'Learning curve', purpose: 'Shows whether the training is getting anywhere.', how: 'It should fall quickly at first and then level off. If it rises, the steps are too long. This is the first thing people look at when they train a model.', now: (x) => `Average squared error ${error(x.loss)}` },
  ],
  steps: [
    { title: 'A wrong line', text: 'At the start both numbers are 1. The line guesses 2 minutes for a trip that took 5, and 4 for one that took 9.', lit: ['errors', 'line'], frames: [0, 0] },
    { title: 'One step', text: 'Both guesses were too low, so both numbers are raised. The error falls from 17 to 3.25.', technical: 'The gradient is −18 for w and −8 for b. Times 0.05, with the sign turned: w = 1.90, b = 1.40.', lit: ['weights', 'curve'], frames: [0, 1] },
    { title: 'And again', text: 'The steps become shorter by themselves, because the error becomes smaller. After 20 steps the guesses are off by about half a minute at most.', technical: 'The error falls quickly along the steep direction and slowly along the flat one. Only after about 320 steps do w = 2 and b = 3 stand there to two decimals.', lit: ['line', 'curve'], frames: [1, -1] },
    { title: 'Too careful', text: 'With a learning rate of 0.01 nothing can go wrong, but the same way takes about five times as many steps.', set: { rate: 0.01 }, lit: ['rate', 'curve'], frames: [0, -1], offer: ['rate'] },
    { title: 'Too bold', text: 'With 0.20 every step jumps over the goal, and further each time. Try to find the largest rate that still works.', technical: 'The limit is 2 divided by the largest eigenvalue of the matrix of second derivatives: 2 / 11.66 = 0.17.', set: { rate: 0.2 }, lit: ['rate', 'curve'], frames: [0, -1], offer: ['rate', 'w'] },
  ],
})

export const visualizations: Visualization[] = [learningLine]
