import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-machines-learn',
  intro: {
    what: 'Machine learning means that a program gets its numbers from examples. A person decides on the form of the calculation. The numbers in it, called weights, are then adjusted until the results fit the examples.',
    why: 'Some rules cannot be written down. Nobody can list the exact steps that tell a cat from a dog in a photo. Collecting ten thousand photos with the right word beside each is tedious, and it can be done.',
    problem: 'How does a machine find out which of its numbers are wrong, in which direction, and by how much? With millions of numbers, trying out every combination would take longer than the universe has existed.',
    where: 'In spam filters, translation, photo search, speech recognition, weather models, the inspection of parts in factories, and the large language models behind chat programs.',
    engineer: 'You will be able to follow every step of learning by hand, tell a good result from a lucky one, and ask the right questions about data before you trust a system that was trained on it.',
  },
  simple: [
    { type: 'statement', text: 'You ride with a new courier. After each trip you tell him how long it really took. After fifty trips he guesses well. Nobody ever told him a rule.' },
    'A machine can learn in the same way. Give it a guess to make: how many minutes does a delivery of three kilometres take? At first its guess is nonsense. You then tell it the right answer. It compares, notices “too short”, and turns its own settings a little, so that the same guess would now come out longer. Then the next example. And again.',
    'What are these settings? Plain numbers. A tiny model for deliveries needs two: minutes for each kilometre, and minutes for ringing the bell and climbing the stairs. A model for photos has millions. The loop is the same: **guess, compare, correct a little, repeat**.',
    'This is a different way to make a program. Usually a person writes the rule, and the computer applies it. Here a person supplies examples with their answers, and the computer finds numbers that fit. The finished numbers are then used like any other program.',
    'The word “learning” promises more than there is. Nothing in the machine understands what a kilometre is. It has found numbers that turn one kind of input into one kind of output, for cases similar to those it has seen. If all your trips were made by bicycle, it knows nothing about cars, and it will not tell you so.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Example', body: 'One case with its right answer: “3 km, 9 minutes”. The right answer is also called the label.' },
      { name: 'Model', body: 'A calculation with open places for numbers. It takes an input and gives a guess.' },
      { name: 'Weight', body: 'One of these numbers. An input is multiplied by it. If the inputs are of similar size, a large weight means that this input matters a lot. Weights that are simply added, without an input, are called biases.' },
      { name: 'Neuron', body: 'The smallest part of many models: multiply each input by its weight, add everything up, and pass the sum through a simple curve. The name comes from nerve cells, and the likeness is a loose one.' },
      { name: 'Loss', body: 'One number that says how wrong the model is over all examples. Zero would be perfect. Learning means making it smaller.' },
      { name: 'Gradient', body: 'It tells for each weight how the loss would change if you raised that weight a tiny bit.' },
      { name: 'Training', body: 'Finding the weights. It takes many rounds through many examples.' },
      { name: 'Inference', body: 'Using the finished weights for a new case. The weights stay as they are.' },
    ] },
    'Here is one neuron, calculated in full. It judges whether a mail is spam. Its first input is how many typical advertising words the mail contains, here 3. Its second input is 1 if the sender is in your address book, and 0 if not. The weights are 0.8 and −4, the bias is −1.5.',
    'For a stranger: 0.8 × 3 + (−4) × 0 − 1.5 = **0.9**. For somebody you know: 0.8 × 3 + (−4) × 1 − 1.5 = **−3.1**. Above zero the neuron says “spam”, below zero “fine”. The same three words count for one sender and are forgiven for the other. You could have written this rule yourself. With two inputs, that is easy. With a million, it is not.',
    { type: 'formula', tex: 'y = \\frac{1}{1 + e^{-(w_1 x_1 + w_2 x_2 + b)}}', inputs: [
      { symbol: 'x1', name: 'advertising words in the mail', unit: '', min: 0, max: 10, value: 3, step: 1 },
      { symbol: 'x2', name: 'sender is known (0 or 1)', unit: '', min: 0, max: 1, value: 0, step: 1 },
      { symbol: 'w1', name: 'weight of the words', unit: '', min: -5, max: 5, value: 0.8, step: 0.1 },
      { symbol: 'w2', name: 'weight of a known sender', unit: '', min: -5, max: 5, value: -4, step: 0.1 },
      { symbol: 'b', name: 'bias', unit: '', min: -5, max: 5, value: -1.5, step: 0.1 },
    ], result: { symbol: 'y', name: 'output of the neuron', unit: '', of: (v) => 1 / (1 + Math.exp(-(v.w1 * v.x1 + v.w2 * v.x2 + v.b))) }, say: (v, y) => `The sum is ${(v.w1 * v.x1 + v.w2 * v.x2 + v.b).toFixed(1)}. The curve turns it into ${y.toFixed(2)}, a number between 0 and 1. ${y > 0.5 ? 'Above one half: spam.' : 'One half or less: fine.'}` },
  ],
  inside: [
    'Learning is a loop. Each turn uses the same five boxes.',
    { type: 'walk', title: 'One turn of the loop', diagram: {
      label: 'An example goes into the model, which uses the weights to make a guess. The guess is compared with the right answer. The error becomes a correction, and the correction changes the weights.',
      nodes: { example: ['Example', 0, 0, 'machines'], model: ['Model', 1, 0, 'logic'], compare: ['Compare', 2, 0, 'logic'], truth: ['Right answer', 3, 0, 'machines'], weights: ['Weights', 1, 1, 'code'], correct: ['Correction', 2, 1, 'logic'] },
      links: ['example>model: 3 km', 'model>compare: guess', 'truth>compare: 9 min', 'compare>correct: error', 'correct>weights: small step', 'weights>model'],
    }, steps: [
      { title: 'An example arrives', body: 'Three kilometres. The model can only work with numbers, so words, sounds and pictures are turned into numbers first.', at: ['example', 'model'] },
      { title: 'The model guesses', body: 'It multiplies by its weights and adds. With one minute for each kilometre and one minute for the stairs, the guess is 4 minutes.', technical: 'The forward pass. Everything needed later for the gradient is kept in memory on the way.', at: ['weights', 'model'] },
      { title: 'Compare', body: 'The trip really took 9 minutes. The guess is 5 minutes too short.', technical: 'The loss turns the error into one number that is never negative. Squaring makes large errors count much more than small ones.', at: ['compare', 'truth'] },
      { title: 'Work out the correction', body: 'Too short means: both numbers were too small. The minutes for each kilometre get a larger correction, because they were multiplied by three and so had more influence on the error.', technical: 'The derivative of the loss for each weight. In a deep network it is calculated from the back to the front with the chain rule: backpropagation.', at: ['compare', 'correct'] },
      { title: 'Change the weights a little', body: 'Only a little, because the next example may pull in another direction. A step that is too large overshoots.', technical: 'Weight minus learning rate times gradient. The learning rate is chosen by people.', at: ['correct', 'weights'] },
      { title: 'And again', body: 'The next guess is made with the new numbers. When the errors have stopped shrinking, training is over, and the numbers are written into a file.', at: ['weights', 'model'] },
    ] },
    'Now with real numbers. The courier made two trips: 1 km in 5 minutes, and 3 km in 9 minutes. The model is **minutes = w × kilometres + b**. We begin with w = 1 and b = 1, and do two steps by hand.',
    'The loss is the average of the squared errors. The gradient for w is here the sum of error × kilometres, and for b simply the sum of the errors. (With two examples, the 2 from squaring and the division by 2 cancel out.) We move by 0.05 of the gradient, in the opposite direction.',
    { type: 'code', language: 'text', title: 'Two steps of gradient descent, by hand', code: 'start   w = 1.00  b = 1.00\n  guesses     1 km: 2.00   3 km: 4.00\n  errors           -3.00        -5.00      loss = (9 + 25) / 2 = 17\n  gradient    w: -3.00 x 1 - 5.00 x 3 = -18.0     b: -8.0\n\nstep 1  w = 1 + 0.05 x 18.0 = 1.90    b = 1 + 0.05 x 8.0 = 1.40\n  guesses     1 km: 3.30   3 km: 7.10\n  errors           -1.70        -1.90      loss = 3.25\n  gradient    w: -1.70 x 1 - 1.90 x 3 = -7.4      b: -3.6\n\nstep 2  w = 1.90 + 0.05 x 7.4 = 2.27  b = 1.40 + 0.05 x 3.6 = 1.58\n  guesses     1 km: 3.85   3 km: 8.39\n  errors           -1.15        -0.61      loss = 0.85\n\nafter 2000 steps:  w = 2.00  b = 3.00     loss = 0', notes: [
      { line: 4, text: 'A negative gradient means: raising this number makes the loss smaller. So we raise it.' },
      { line: 8, text: 'From 17 to 3.25 in one step. The first steps are often the largest.' },
      { line: 15, text: 'Two minutes for each kilometre and three for the stairs. That fits both trips exactly: 2 + 3 = 5 and 6 + 3 = 9. Nobody told the program.' },
    ] },
  ],
  deep: [
    ...simply(
      'Picture yourself on a hill in thick fog, and you want to get to the valley. You cannot see it. But you can feel with your feet which way the ground falls. So you take a step downhill, feel again, take another. The height is the loss, your position is the set of weights, and the slope under your feet is the gradient. This is **gradient descent**.',
      'How long should a step be? With tiny ones you are still walking next week. With giant leaps you jump across the valley and land higher on the other side than you were before. In our example, a step of 0.2 in place of 0.05 raises the loss from 17 to about 30, then to 53, and it goes on growing. Choosing the size of the step is one of the most common tasks of those who train models.',
      'One neuron can only draw a straight border: so much of this, so little of that. For anything more complicated, neurons are arranged in **layers**. The outputs of the first layer are the inputs of the next. The first may react to edges in a picture, later ones to shapes. Nobody assigns these jobs. They come out of the training, and it is often hard to say afterwards what one particular neuron does.',
      'Then there is the danger of learning by heart. A pupil who memorises the answers of last year’s test gets full marks in that test and fails the next one. A model can do that too. This is called **overfitting**. The remedy is simple and strict: hide part of the examples, never show them during training, and judge the model only by those.',
      { type: 'expand', title: 'Is a chat program made in the same way?', text: 'At its core, yes. A large language model is trained to continue text: here are some words, which piece of a word comes next? The right answer stands in the text itself, so nobody has to write labels. It has billions of weights instead of two. After that come further rounds in which people or other programs judge its answers. That it writes fluently does not prove that what it writes is true. It was trained for likely text.' },
    ),
    ...technically(
      '**The update rule.** For parameters θ, learning rate η and loss L, one step is',
      { type: 'equation', tex: '\\theta_{t+1} = \\theta_t - \\eta \\, \\nabla_\\theta L(\\theta_t)', where: [
        { symbol: '\\theta', meaning: 'all weights and biases together' },
        { symbol: '\\eta', meaning: 'the learning rate, chosen before training' },
        { symbol: '\\nabla_\\theta L', meaning: 'the gradient: one partial derivative for each parameter' },
      ] },
      'How long may a step be? For the example with the two trips, the loss after one step can be written down exactly. It is a parabola in η. Move the slider and find both the best step and the point where things get worse:',
      { type: 'formula', tex: 'L_1 = 17 - 388\\,\\eta + 2260\\,\\eta^2', inputs: [
        { symbol: 'η', name: 'learning rate', unit: '', min: 0, max: 0.25, value: 0.05, step: 0.005 },
      ], result: { symbol: 'L1', name: 'loss after the first step', unit: 'min²', of: (v) => 17 - 388 * v['η'] + 2260 * v['η'] ** 2 }, say: (v, r) => `w becomes ${(1 + 18 * v['η']).toFixed(2)} and b becomes ${(1 + 8 * v['η']).toFixed(2)}. ${r > 17 ? 'Worse than at the start: the step is too long.' : r < 0.6 ? 'Close to the best single step.' : 'Better than at the start.'} Repeated steps of more than about 0.17 grow without limit here.` },
      'The limit of 0.17 is 2 divided by the largest eigenvalue of the matrix of second derivatives, here 11.66. For a linear model with squared error the loss surface is convex, a single bowl. A network with hidden layers has no such guarantee. In practice, the data is also cut into small batches, and each step uses the gradient of one batch only. That is **stochastic** gradient descent: noisier, and very much cheaper for each step. Methods such as Adam adapt the step for each weight.',
      '**A neuron that classifies.** Take the spam neuron with the sigmoid curve and the loss −ln(probability of the right class). Its gradient is pleasantly simple: (output − label) × input. For the unknown sender the output is 0.711. If the mail really was spam, the label is 1 and the error −0.289. With a learning rate of 0.5, w₁ goes from 0.8 to 1.234 and the bias from −1.5 to −1.355. The weight w₂ does not move, because its input was 0. The next time, the output is 0.913.',
      '**Layers.** A layer calculates a matrix times a vector, adds biases and applies a curve to each result. Without the curve, two layers would collapse into one, since the product of two matrices is again a matrix. A common curve is the rectified linear unit (ReLU), max(0, x). A network with 784 inputs, 100 hidden neurons and 10 outputs has 784 × 100 + 100 + 100 × 10 + 10 = 79,510 parameters.',
      '**Backpropagation** is the chain rule, applied from the loss back to the inputs, with intermediate results reused. It gives all partial derivatives for roughly the cost of a few forward passes. Trying out each weight separately would need one forward pass for each of them. The price is memory: the values of the forward pass have to be kept until the way back.',
      '**Overfitting in numbers.** Six noisy trips of 1 to 6 km are fitted twice: with a straight line (2 parameters) and with a polynomial of degree 5 (6 parameters). Six other trips were never shown: five between 1.5 and 5.5 km, and one of 7 km, outside the range.',
      { type: 'code', language: 'text', title: 'Six trips learned, six trips hidden', code: 'model        mean squared error    mean squared error    prediction\n             on trips it saw       on hidden trips       for 7 km\nline                0.37                  0.10            16.8 min\ndegree 5            0.00                284.05           -24.1 min', notes: [
        { line: 3, text: 'It cannot follow the noise, and that is its strength. Being better on the hidden trips than on the seen ones is luck with so few points.' },
        { line: 4, text: 'It passes exactly through all six points, noise included. Between them it is off by up to 1.8 minutes. Beyond them it falls off a cliff: minus 24 minutes for a delivery. That one trip of 7 km makes nearly all of the 284. Without it, the figure would be 1.37, still about fourteen times that of the line. Calculated with invented data.' },
      ] },
      'So data is split into three parts. The **training set** fits the weights. The **validation set** helps to choose everything else: size, learning rate, when to stop. The **test set** is used once, at the end. Whoever improves the model after each look at the test set has begun to train on it. If training loss falls while validation loss rises, the model has begun to memorise.',
      '**Accuracy can deceive.** Of 1,000 mails, 10 are spam. A model that always says “fine” is right in 99% of cases and useless. So ask two questions. Of those it marked, how many were spam? That is precision. Of all spam, how much did it find? That is recall. Which matters more depends on the damage each kind of mistake does.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Spam filters', body: 'Every mail you mark as spam is another labelled example. Senders change their style, so the filter has to be trained again and again.' },
      { title: 'A speaker that hears its name', body: 'A small model inside the device recognises one word without sending anything away. It was trained elsewhere, and only its finished weights are in the speaker.', to: '/how-things-work/smart-speaker' },
      { title: 'Alarms in a network', body: 'Unusual logins can be marked by a trained model. A person still has to decide, because unusual does not mean malicious.', to: '/learn/detecting-network-attacks' },
      { title: 'When a rule is better', body: 'A thermostat that switches at 20 degrees needs no training. If you can write the rule down and test it, do so.', to: '/learn/pid-control' },
    ] },
  ],
  parts: [
    'Around the small loop stands a larger system. Most of the work, and most of the mistakes, are in the boxes on the left.',
    { type: 'explorer', diagram: {
      label: 'Raw data is labelled and split. One part trains the model, one checks it during training, one tests it at the end. The finished weights go to the device or server that uses them. What happens there is watched and leads to new data.',
      nodes: { raw: ['Raw data', 0, 0, 'machines'], label: ['Labels', 0, 1, 'machines'], split: ['Split', 1, 1, 'code'], train: ['Trainer', 2, 0, 'logic'], valid: ['Validation', 2, 1, 'logic'], test: ['Final test', 2, 2, 'logic'], weights: ['Weights file', 3, 0, 'code'], use: ['Inference', 3, 1, 'machines'], watch: ['Monitoring', 3, 2, 'connection'] },
      links: ['raw>label', 'label>split', 'split>train: about 70%', 'split>valid', 'split>test', 'train<>valid: better?', 'train>weights', 'weights>use', 'use>watch'],
    }, components: [
      { id: 'raw', name: 'Raw data', purpose: 'Shows the machine the world.', how: 'Photos, measurements, texts, logs. Whatever is missing here will be missing in the model.', inputs: 'The world, as somebody recorded it', outputs: 'Cases without answers', connects: 'Labels', topic: 'data-representation', fails: 'If the data was collected in one place, one season or from one group of people, the model fits only those.' },
      { id: 'label', name: 'Labels', purpose: 'Say what the right answer is.', how: 'People mark each case, or the answer is known from later events, such as the real duration of a trip.', technical: 'Two people often disagree. Measure how often, because no model can be better than its labels in a way that you could notice.', inputs: 'Cases', outputs: 'Examples', connects: 'Raw data and split', topic: 'machine-learning-basics' },
      { id: 'split', name: 'Split', purpose: 'Keeps some examples secret.', how: 'Shuffle and divide, for example 70, 15 and 15 per cent.', technical: 'Photos of the same person or measurements of the same machine must land in the same part. Otherwise the test contains what was already seen. For data in time, train on the past and test on the later part.', inputs: 'Examples', outputs: 'Three separate sets', connects: 'Trainer, validation, test', topic: 'machine-learning-basics' },
      { id: 'train', name: 'Trainer', purpose: 'Runs the loop.', how: 'Guess, compare, correct, over and over.', technical: 'Usually on graphics processors or special chips, because nearly all of it is matrix multiplication.', inputs: 'Training set, start weights, learning rate', outputs: 'Better weights', connects: 'Validation and weights', topic: 'ai-hardware' },
      { id: 'valid', name: 'Validation', purpose: 'Warns when the model starts to memorise.', how: 'After each round, the loss on examples that were not used for corrections is measured.', inputs: 'Weights so far', outputs: 'Go on, stop, or try other settings', connects: 'Trainer', topic: 'machine-learning-basics' },
      { id: 'test', name: 'Final test', purpose: 'Gives an honest figure.', how: 'Used once, when all decisions have been made. Report it for each group separately, and not only on average.', inputs: 'Hidden examples', outputs: 'The figure you may publish', connects: 'Split', topic: 'machine-learning-basics', fails: 'If it is used repeatedly for decisions, it turns into a second validation set, and its figure becomes too good.' },
      { id: 'weights', name: 'Weights file', purpose: 'Holds everything that was learned.', how: 'A long list of numbers. With the plan of the model, it is the whole result.', technical: 'Size is the number of parameters times the bytes for each: a million weights in 32 bits take 4 MB.', inputs: 'Trainer', outputs: 'Copies for every device', connects: 'Inference', topic: 'data-representation', fails: 'Whoever can change this file changes the behaviour of the product. Sign it like firmware.' },
      { id: 'use', name: 'Inference', purpose: 'Answers new cases.', how: 'Only the forward pass. No comparison, no correction.', technical: 'One pass costs a small fraction of one training step. With millions of users, the sum over all passes can still exceed the cost of training.', inputs: 'A new case', outputs: 'A guess, often with a score', connects: 'Weights and monitoring', topic: 'edge-ai' },
      { id: 'watch', name: 'Monitoring', purpose: 'Notices when the world has changed.', how: 'Compares the inputs and results of today with those of the training. If they drift apart, new data has to be collected.', inputs: 'Results in use', outputs: 'A signal to train again', connects: 'People, and through them new data', topic: 'machine-learning-basics' },
    ] },
  ],
  system: [
    'Training and inference are so different that they usually happen in different places. Training may take weeks in a data centre, and it needs the examples, the gradients and a great deal of memory. Inference takes milliseconds. A phone or a microcontroller can do it with a small model, without a network.',
    { type: 'mermaid', label: 'Training in a data centre produces a file of weights. The file is checked, signed and sent to devices. Devices use it for guesses.', caption: 'Learned once, used a million times.', code: `flowchart LR
  E["Examples"] --> T["Training<br/>data centre, days"]
  T --> W["Weights<br/>one signed file"]
  W --> P["Phone"]
  W --> S["Server"]
  W --> M["Microcontroller"]
  P --> G["A guess<br/>in milliseconds"]` },
    'This also answers a common question. Does a model learn from me while I use it? Not by itself: inference does not touch the weights. It learns from you only if somebody collects your inputs and trains again with them. Whether that happens is a decision of the provider, and stands in its terms.',
  ],
  security: [
    'A model does what its examples taught it. This is why the first security question is about data, before anybody attacks anything.',
    'A published study from 2018 shows it. Three commercial programs guessed from photos whether a person was a man or a woman. For men with lighter skin, the worst of them erred in 0.8% of cases. For women with darker skin, the error was up to 34.7%. In two common collections of test photos, 79.6% and 86.2% of the people had lighter skin. So an average over such a collection looked fine and hid the problem.',
    'The sum behind this is quick. Take 900 people from group A with 1% errors and 100 from group B with 20%. That is 9 + 20 = 29 mistakes in 1,000: 97.1% correct. Nobody would guess from this number that every fifth person in group B is judged wrongly.',
    { type: 'concepts', items: [
      { name: 'Bias from the world', body: 'If past decisions were unfair, a model trained on them repeats them. More data of the same kind does not help. NIST distinguishes bias from institutions, from human judgement, and from statistics, and warns against looking only at the last.' },
      { name: 'Poisoned examples', body: 'If strangers can add training data, somebody may add false cases on purpose. Record where data comes from, check samples, and compare a new model with the old one before it goes out.' },
      { name: 'Inputs made to deceive', body: 'Small, deliberate changes can turn a correct guess into a wrong one. Known defences reduce this and do not remove it. So no important decision should hang on one model alone.' },
      { name: 'Secrets that leak', body: 'A model can reveal parts of its training data. Do not train on what must stay secret, or limit it with methods made for this, and test for it.' },
      { name: 'The file itself', body: 'Weights from an unknown source are like a program from an unknown source. Some formats can even carry code. Take them from a known place, and check hash or signature.' },
    ] },
    ...technically('NIST has a common vocabulary for this in AI 100-2 (edition of 2025). It distinguishes evasion, poisoning and privacy attacks on predictive systems, and adds misuse for generative ones. The report is a taxonomy and no standard to certify against, and it states openly that current mitigations have limits. For your own systems, treat a model like any other component with untrusted input: validate what goes in, limit what its output can trigger, log both, and keep a way back to the previous version.'),
  ],
  takeaways: [
    'A model is a calculation whose numbers come from examples. A neuron multiplies, adds and applies a simple curve.',
    'The loss says how wrong it is. The gradient says for each weight which way is better.',
    'Gradient descent takes small steps against the gradient. Steps that are too long make things worse.',
    'Training changes the weights. Inference only uses them.',
    'A model that is perfect on known examples may have memorised them. Only hidden examples show what it is worth.',
    'Gaps and prejudices in the data come back as behaviour. Look at the errors of each group, and not only at the average.',
  ],
  check: { questions: [
    ask('neuron-sum', 'choice', 'A neuron has the weights 2 and −1 and the bias 0.5. Its inputs are 3 and 4. What is the sum before the curve?',
      right('2.5', '2 × 3 = 6, −1 × 4 = −4, and 6 − 4 + 0.5 = 2.5.'),
      wrong('10.5', 'Here the minus sign of the second weight was lost.'),
      wrong('7.5', 'That adds inputs and bias without using the weights: 3 + 4 + 0.5.')),
    ask('gradient-sign', 'concept', 'For one weight the gradient is −7.4. What does gradient descent do with this weight?',
      wrong('It lowers it, because the gradient is negative', 'The step goes against the gradient. Minus a negative number is plus.'),
      right('It raises it a little', 'A negative gradient means that the loss falls when the weight grows. So the weight is raised, by the learning rate times 7.4.'),
      wrong('It sets it to −7.4', 'The gradient is a slope and no new value for the weight.')),
    ask('memorised', 'scenario', 'After ten rounds, the loss on the training examples keeps falling. The loss on the validation examples has been rising for three rounds. What do you do?',
      wrong('Train longer, until the training loss is zero', 'That would strengthen exactly what is going wrong.'),
      wrong('Move the validation examples into the training set, so that they are learned too', 'Then the warning light is gone and the problem stays.'),
      right('Stop, go back to the weights of three rounds ago, and think about more data or a smaller model', 'The model has begun to memorise. The best version is the one before the validation loss rose.')),
    ponder('third-step', 'practice', 'Continue the example with the courier. After step 2, w = 2.27 and b = 1.58, and the errors are −1.15 and −0.61. Do step 3 with the learning rate 0.05, and give the new w, the new b and the new guesses.', 'The gradient for w is −1.15 × 1 − 0.61 × 3 = −2.98. For b it is −1.15 − 0.61 = −1.76. So w = 2.27 + 0.05 × 2.98 = 2.419 and b = 1.58 + 0.05 × 1.76 = 1.668. The new guesses are 2.419 + 1.668 = 4.09 minutes for 1 km and 7.257 + 1.668 = 8.93 minutes for 3 km. The errors are now −0.91 and −0.07, and the loss is (0.834 + 0.006) ÷ 2 ≈ 0.42.'),
    ponder('data-questions', 'practice', 'A company offers a camera that recognises damaged parts in your workshop, “99% accurate”. Which questions do you ask before buying?', 'First, on which parts and in which light was it trained and tested, and were the test pictures really unseen? If only one part in a hundred is damaged, a camera that always says “fine” reaches 99% too. So I ask how many of the damaged parts it finds, and how many of those it reports are really damaged. I want these figures for each kind of part and each kind of damage. Then I ask who notices when our parts change, how it is trained again, and what happens to our pictures. Finally I test it for a week beside a person, with parts from our own workshop.'),
  ] },
  related: [
    { label: 'Hardware for artificial intelligence', to: '/learn/ai-hardware', why: 'Why these sums need special chips, and why memory is the limit.' },
    { label: 'Floating-point numbers', to: '/learn/floating-point', why: 'What happens to weights when they are stored in few bits.' },
    { label: 'Close a feedback loop', to: '/lab/robotics/feedback-loop', why: 'Measure, compare, correct: the same idea with motors in place of weights.' },
    { label: 'CPU and GPU', to: '/visualizations/cpu-and-gpu', why: 'Many equal sums at once.' },
    { label: 'Risk and governance', to: '/learn/risk-and-governance', why: 'Decide who answers for a system that can be wrong.' },
  ],
  references: [
    cite('mlccGradient', 'Loss, gradient descent, and the convex surface of linear models.'),
    cite('mlccOverfit', 'Overfitting, loss curves, and the split into training, validation and test data.'),
    cite('cs231nNeuron', 'Neurons, activation functions, layers and the counting of parameters.'),
    cite('cs231nBackprop', 'Backpropagation as the chain rule, step by step.'),
    cite('genderShades', 'Error rates of three commercial systems for four groups, and the make-up of two test collections.'),
    cite('nistAml', 'The terms evasion, poisoning, privacy and misuse, and the limits of current defences.'),
    cite('nistAiBias', 'Three kinds of bias: systemic, human, and statistical.'),
  ],
} satisfies Lesson
