import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'ai-hardware',
  intro: {
    what: 'Chips for artificial intelligence (AI) are built around one operation: multiplying a large table of numbers by a list of numbers. They do it with thousands of small multipliers side by side, and with memory that can feed them.',
    why: 'A trained model consists almost entirely of such multiplications. An ordinary processor can do them too, one group after the other. For a model with billions of weights, that is far too slow and costs too much energy.',
    problem: 'Multiplying is cheap and quick. The weights, however, lie in memory, and there are far too many of them to fit on the chip. Bringing them to the multipliers takes longer than multiplying them. This is called the memory wall.',
    where: 'In data centres, by the thousand. Smaller relatives sit in phones, laptops, cameras and cars, usually as one block of a larger chip.',
    engineer: 'You will be able to estimate how fast a model can run on a given chip, see whether memory or arithmetic is the limit, and read advertised figures such as “40 TOPS” with care.',
  },
  simple: [
    { type: 'statement', text: 'A kitchen with two thousand cooks and one narrow door to the pantry. Buying more cooks will not help.' },
    'Every ingredient has to come through that door. The cooks chop a carrot in a second and then wait for the next. Most of the time, most of them stand around. Anybody who wants more meals has to widen the door, bring smaller packets, or cook many portions with each delivery.',
    'A chip for artificial intelligence is in the same position. The cooks are its multipliers. The pantry is the memory with the weights of the model. And the three remedies are exactly those that engineers use: **wider memory**, **smaller numbers**, and **several requests at once**, so that each weight, once fetched, is used many times.',
    'What is being cooked? In principle one single dish. Each layer of a model takes a list of numbers, multiplies it by a big table of weights, and adds up the results. Then comes the next layer with the next table. There is hardly a decision to make on the way: no “if this, then that”. This is why thousands of simple calculators in step beat a few clever ones.',
    'And the numbers need not be precise. If a weight is 0.42 or 0.4237 makes almost no difference to the answer. So many chips calculate with 8 bits where scientists would use 32 or 64. Smaller numbers go through the door four at a time.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Matrix', body: 'A table of numbers. Here it holds the weights of one layer.' },
      { name: 'Multiply-accumulate', body: 'Multiply two numbers and add the result to a sum. The basic step of all these chips. Makers count it as two operations.' },
      { name: 'FLOPS and TOPS', body: 'Operations in a second. FLOPS are operations with floating-point numbers, TOPS are trillions of operations, usually with small whole numbers. Both are peaks that the calculators reach only when nobody has to wait.' },
      { name: 'Bandwidth', body: 'How many bytes memory delivers in a second.', term: 'bandwidth' },
      { name: 'High-bandwidth memory (HBM)', body: 'Memory chips stacked on top of each other, right beside the processor and joined to it by thousands of short wires.' },
      { name: 'Quantisation', body: 'Storing numbers in fewer bits, with a common scale.' },
      { name: 'Batch', body: 'Several inputs that go through the model together and share each weight that was fetched.' },
    ] },
    'A tiny example shows the operation. A layer has two neurons with three inputs each, so its table has two rows and three columns.',
    { type: 'code', language: 'text', title: 'A matrix times a vector', code: 'weights          input      result\n[ 2  0  1 ]      [ 3 ]      2x3 + 0x4 + 1x5 = 11\n[ 1 -1  2 ]  x   [ 4 ]  =   1x3 - 1x4 + 2x5 =  9\n                 [ 5 ]\n\n6 weights fetched, 6 multiply-accumulates, 12 operations', notes: [
      { line: 2, text: 'One row is one neuron. Rows do not depend on each other, so all of them can be calculated at the same time.' },
      { line: 6, text: 'For one input, each weight is fetched, used once and thrown away. That is the bad case: as many fetches as sums.' },
    ] },
    'Now to the names on the boxes. A **graphics processor** (GPU) was built for pictures and can run any program that consists of equal, independent sums. Current ones contain extra units for matrices. A **tensor processing unit** (TPU) is Google’s own design for its data centres: a few very large grids of multipliers and little else. A **neural processing unit** (NPU) is the small, frugal version in phones and laptops. The borders are blurred, because all three contain matrix units today.',
  ],
  inside: [
    'The first TPU is the best example to look into, because Google has described it in detail. Its heart is a grid of 256 × 256 multipliers. It dates from 2015, and later chips are much larger, but the idea has stayed.',
    { type: 'walk', title: 'Numbers walk through a grid', diagram: {
      label: 'Weights come from memory through a queue into a grid of multipliers. Inputs come from a buffer on the chip. The sums are collected, passed through a curve, and return to the buffer. A host computer fills and empties the buffer.',
      nodes: { memory: ['Weights in memory', 0, 0, 'connection'], queue: ['Weight queue', 1, 0, 'logic'], grid: ['Grid of multipliers', 2, 0, 'logic'], sums: ['Collected sums', 3, 0, 'logic'], host: ['Host computer', 0, 1, 'machines'], buffer: ['Buffer on the chip', 2, 1, 'logic'], curve: ['Curve', 3, 1, 'logic'] },
      links: ['memory>queue: 34 GB/s', 'queue>grid: weights', 'buffer>grid: inputs', 'grid>sums', 'sums>curve', 'curve>buffer: next inputs', 'host<>buffer'],
    }, steps: [
      { title: 'The host delivers the inputs', body: 'An ordinary computer sends the numbers to be judged, for example a picture. They are placed in a fast memory on the chip.', at: ['host', 'buffer'] },
      { title: 'Weights move in', body: 'A tile of 256 × 256 weights is brought from memory. They take their places in the grid and stay there for a while.', technical: '65,536 weights of 8 bits. At 34 GB/s that takes 1.93 microseconds, or about 1,350 clock cycles at 700 MHz.', at: ['memory', 'queue', 'grid'] },
      { title: 'Inputs stream through', body: 'The inputs enter from the left, a little staggered, and move from one multiplier to its neighbour. Each multiplies, adds its product to the sum that arrives from above, and passes everything on.', technical: 'A systolic array. A value is read from the buffer once and used 256 times on its way. That saves energy, because reading a large memory costs far more than multiplying.', at: ['buffer', 'grid'] },
      { title: 'Sums come out below', body: 'After a short start-up, 256 finished results leave the grid in every clock cycle.', technical: '65,536 multiply-accumulates × 2 × 700 million cycles = 92 trillion operations a second. This is the peak.', at: ['grid', 'sums'] },
      { title: 'Apply the curve', body: 'A small unit passes each sum through the curve of the layer. The results are the inputs of the next layer.', at: ['sums', 'curve', 'buffer'] },
      { title: 'And the wait', body: 'The next tile needs 1,350 cycles to arrive. If fewer than about 1,350 inputs use the present one, the grid stands idle.', technical: 'Google reported that four of its six typical applications were limited by memory, and that a faster memory would have roughly tripled the speed it achieved.', at: ['memory', 'grid'] },
    ] },
  ],
  deep: [
    ...simply(
      'Let us do the sum for a modern chip. The model has 7 billion weights, one byte each. To produce the next piece of a word, **every** weight is needed once. So 7 billion bytes have to come through the door. The NVIDIA H100, a widely used data-centre chip, has a memory that delivers 3,350 billion bytes a second. That takes 2.1 thousandths of a second.',
      'And the arithmetic? 7 billion multiplications and as many additions: 14 billion operations. The maker gives a peak of 2,000 trillion a second for such small numbers. That takes 7 **millionths** of a second. The calculators would be finished 300 times sooner than the delivery. With a single customer, they would wait for more than 99% of the time.',
      'With 300 customers, the balance changes. All of them need the same weights. Each weight is fetched once and used 300 times, and now cooks and door are equally busy. This is why such services gather requests of many people and handle them together. It also explains why the same chip is far cheaper for each answer in a busy data centre than on your desk.',
      'Real systems do not reach these figures. Each conversation also has its own notes, which have to be stored and read, and chips never run at their peak all the time. As a first estimate, the sum still tells you which side is the limit.',
      { type: 'expand', title: 'Why not simply put all the memory on the chip?', text: 'It is done, up to a point, and some makers go very far with it. But the fast kind of memory needs six transistors for each bit, and a chip can only be so large before too many are spoiled in the making. 7 billion weights of 8 bits would need more than 300 billion transistors for the storage alone. The memory beside the chip needs one transistor and a capacitor for each bit and is made in another kind of factory. So it stays outside, as near as possible.' },
    ),
    ...technically(
      '**The estimate as a formula.** For one pass through a dense model, the time is at least the longer of the two:',
      { type: 'formula', tex: 't = \\max\\left(\\frac{N\\,b}{B},\\; \\frac{2\\,N\\,n}{F}\\right)', inputs: [
        { symbol: 'N', name: 'weights in the model', unit: '', min: 1e8, max: 7e10, value: 7e9, log: true },
        { symbol: 'b', name: 'bytes for each weight', unit: 'B', min: 0.5, max: 4, value: 1, step: 0.5 },
        { symbol: 'B', name: 'memory bandwidth', unit: 'B/s', min: 5e10, max: 1e13, value: 3.35e12, log: true },
        { symbol: 'F', name: 'peak of the calculators', unit: '1/s', min: 1e13, max: 5e15, value: 2e15, log: true },
        { symbol: 'n', name: 'requests handled together', unit: '', min: 1, max: 1000, value: 1, step: 1 },
      ], result: { symbol: 't', name: 'shortest time for one pass', unit: 's', of: (v) => Math.max((v.N * v.b) / v.B, (2 * v.N * v.n) / v.F) }, say: (v, t) => { const need = (v.b * v.F) / (2 * v.B), memory = v.n < need; return `${memory ? 'Memory' : 'Arithmetic'} is the limit. At best ${Math.round(v.n / t).toLocaleString('en')} results a second for all requests together. ${memory ? `The calculators are busy for ${((100 * v.n) / need).toPrecision(2)}% of the time. About ${Math.round(need).toLocaleString('en')} requests together would fill them.` : 'More requests no longer raise the total. They only make each one wait longer.'}` } },
      'The formula leaves out the stored context of each request (the key-value cache), the reading of the prompt, which reuses weights for many words at once and is therefore limited by arithmetic, and every loss in practice. It is a lower limit for the time. The lesson on graphics processors shows the same idea in general form, as the roofline.',
      '**Number formats.** What fits through the door depends on the size of a number. A floating-point number has a sign, an exponent for its size and a fraction for its precision.',
      { type: 'code', language: 'text', title: 'Five ways to store a weight', code: 'format      sign + exponent + fraction   largest value   0.1 becomes      7 billion\nFP32        1 + 8 + 23                   3.4 x 10^38     0.100000001        28 GB\nFP16        1 + 5 + 10                   65,504          0.09998            14 GB\nBF16        1 + 8 + 7                    3.4 x 10^38     0.1001             14 GB\nFP8 E4M3    1 + 4 + 3                    448             0.1016              7 GB\nINT8        whole number, -128 to 127    127 x scale     0.10 (scale 0.01)   7 GB', notes: [
        { line: 3, text: 'More precise than BF16, but large values overflow. In training, the loss is often multiplied by a factor to keep small gradients in range.' },
        { line: 4, text: 'The upper half of an FP32 number, rounded. Same range, much less precision. Google chose it because networks react more to range than to the last digits.' },
        { line: 5, text: 'Proposed by NVIDIA, Arm and Intel in 2022. A second variant, E5M2, has more range (up to 57,344) and even less precision.' },
        { line: 6, text: 'Needs a scale for each table or each row. The scale is stored once.' },
      ] },
      '**Quantisation, worked out.** Four weights: 0.42, −1.27, 0.0837 and 0.90. The largest has the size 1.27, so the scale is 1.27 ÷ 127 = 0.01. As whole numbers they are 42, −127, 8 and 90. Multiply them by the inputs 1, 0.5, 2 and −1. Exact: −0.948. With the small numbers: −0.955. For most networks this is good enough, and where it is not, the weights are adjusted by some more training with rounded numbers. Values that pass between layers often need an offset too, the zero point. Sums are kept in 32 bits, or they would overflow.',
      'Fewer bits help twice. A multiplier grows about with the square of the width of the fraction. According to Google, one for BF16 takes an eighth of the area of one for FP32. An 8-bit integer multiplication can need up to six times less energy than one in FP16. And every halving of the size doubles the number of weights that memory delivers in a second. In the formula above, set b to 0.5 for 4 bits.',
      '**Reading data sheets.** The product page of the H100 lists 3,958 TOPS for INT8. A footnote says “with sparsity”: half of the values are assumed to be zero in a certain pattern and are skipped. Without that, about half remains, and NVIDIA’s own technical article gives 2,000. The FP32 figure on the same page is 67 trillion. Four questions for each figure: which format, with or without sparsity, one chip or a whole box, peak or measured?',
      '**Newer and larger.** The H100 of 2022 is used here since its figures are well documented. It has 80 GB of HBM. Google’s Ironwood generation (TPU7x) is listed with 192 GiB at 7.38 TB/s, and with 4,614 trillion FP8 operations a second. Divide peak by bandwidth: about 600 operations for each byte with the H100, about 625 with Ironwood. The first TPU had about 2,700. Memory remains the scarce part.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A phone', body: 'Its NPU recognises faces and cleans up photos. It shares memory with the rest of the phone, so its bandwidth is modest and its models are small.', to: '/how-things-work/smartphone' },
      { title: 'A laptop with an NPU', body: 'For some features of Windows, Microsoft asks for more than 40 TOPS. Many NPUs accept only small whole numbers, so a model has to be quantised first.', to: '/how-things-work/laptop' },
      { title: 'A camera at the door', body: 'A tiny accelerator decides on the spot whether there is a person or a cat. Only then is a picture sent.', to: '/how-things-work/security-camera' },
      { title: 'A rack in a data centre', body: 'Dozens of accelerators, joined by a network of their own, with a cooling system to match. One H100 module may draw up to 700 W.', to: '/how-things-work/data-centre-rack' },
    ] },
  ],
  parts: [
    'A data-centre accelerator, simplified. The names differ from maker to maker, the roles do not.',
    { type: 'explorer', diagram: {
      label: 'A host processor sends work to a scheduler. It drives matrix units and general units. Both use memory on the chip, which exchanges data with stacked memory beside it, and through a fast link with a neighbouring chip.',
      nodes: { host: ['Host processor', 0, 0, 'machines'], schedule: ['Scheduler', 1, 0, 'code'], matrix: ['Matrix units', 2, 0, 'logic'], general: ['General units', 1, 1, 'logic'], onchip: ['Memory on the chip', 2, 1, 'logic'], hbm: ['Stacked memory', 3, 1, 'connection'], link: ['Chip-to-chip link', 2, 2, 'connection'], peer: ['Next chip', 3, 2, 'machines'] },
      links: ['host<>schedule', 'schedule>matrix', 'schedule>general', 'matrix<>onchip', 'general<>onchip', 'onchip<>hbm', 'onchip<>link', 'link<>peer'],
    }, components: [
      { id: 'host', name: 'Host processor', purpose: 'Runs the program around it.', how: 'An ordinary processor reads files, prepares inputs and starts the work on the accelerator.', inputs: 'Requests', outputs: 'Commands and data', connects: 'Scheduler', topic: 'cpu-architecture', fails: 'If it prepares data too slowly, the expensive chip waits, and all its figures look fine except the one for use.' },
      { id: 'schedule', name: 'Scheduler', purpose: 'Hands out the work.', how: 'It splits the task into pieces and gives each group of calculators the next one.', technical: 'In a GPU it is dynamic hardware. In a TPU, the compiler plans most of it in advance.', inputs: 'Commands', outputs: 'Work for the units', connects: 'Host and units', topic: 'gpu-architecture' },
      { id: 'matrix', name: 'Matrix units', purpose: 'Multiply tables.', how: 'Grids of small multipliers whose results are added on the way.', technical: 'NVIDIA calls them tensor cores, Google matrix multiply units. In the newest TPUs a unit has 256 × 256 multipliers, in several before them 128 × 128.', inputs: 'Weights and values', outputs: 'Sums', connects: 'Memory on the chip', topic: 'ai-hardware' },
      { id: 'general', name: 'General units', purpose: 'Do everything else.', how: 'Curves, sorting, choosing, and the operations that somebody invented last month.', technical: 'Vector units. If a new kind of model needs much of this, chips with large grids lose their advantage.', inputs: 'Sums', outputs: 'Values for the next layer', connects: 'Memory on the chip', topic: 'gpu-computing' },
      { id: 'onchip', name: 'Memory on the chip', purpose: 'Keeps the tile of the moment.', how: 'Very fast and very small, some tens to hundreds of megabytes.', technical: 'Static memory. The program or the compiler cuts tables into tiles that fit.', inputs: 'Tiles from stacked memory', outputs: 'Numbers in every cycle', connects: 'All units, HBM, link', topic: 'cache-memory' },
      { id: 'hbm', name: 'Stacked memory', purpose: 'Holds the model.', how: 'Several stacks of memory chips stand beside the processor in one package.', technical: 'The H100 has five stacks with 80 GB in all. The bus is thousands of wires wide and runs at moderate speed.', inputs: 'Weights, at the start', outputs: 'Up to several terabytes a second', connects: 'Memory on the chip', topic: 'ram-rom', fails: 'If the model does not fit, it has to be shrunk or spread over several chips.' },
      { id: 'link', name: 'Chip-to-chip link', purpose: 'Joins chips into one large machine.', how: 'Direct connections that are much faster than the slot of an ordinary computer.', technical: 'For the H100, NVLink gives 900 GB/s, both directions added. That is about a quarter of its memory bandwidth.', inputs: 'Results for others', outputs: 'Results of others', connects: 'Next chip', topic: 'bus-architecture' },
      { id: 'peer', name: 'Next chip', purpose: 'Has another part of the model or of the data.', how: 'It does the same work at the same time.', inputs: 'What it needs from its neighbours', outputs: 'Its share', connects: 'Link', topic: 'parallel-processing', fails: 'With thousands of chips, one fails every so often. Training saves its state regularly in order to go on from there.' },
    ] },
  ],
  system: [
    'A model with 400 billion weights in BF16 has 800 GB. An H100 holds 80. So ten chips would be needed for the weights alone, and in training there are gradients and further values for each weight on top. The work has to be divided. There are three ways, and large systems use all of them together.',
    { type: 'mermaid', label: 'Three ways to divide a model: each chip has a full copy and different data, each chip has different layers, or each chip has a part of every table.', caption: 'Divide the data, the layers or the tables.', code: `flowchart TD
  M["One model, many chips"] --> D["Divide the data<br/>every chip has a full copy"]
  M --> L["Divide the layers<br/>chip after chip, like a pipeline"]
  M --> T["Divide the tables<br/>every chip has a slice of each layer"]
  D --> D2["Exchange: corrections,<br/>once for each step"]
  L --> L2["Exchange: results<br/>between two layers"]
  T --> T2["Exchange: partial sums,<br/>in every layer"]` },
    'Dividing tables needs the most exchange, so it is done among neighbours with the fastest links. A published study trained a model with a trillion weights on 3,072 GPUs in this combined way and reached 52% of the theoretical peak. That is considered a good value. The other half goes to waiting, exchanging and work that is no multiplication.',
    'So the network is a part of the calculator. Google lists up to 9,216 chips for one pod of its Ironwood generation, joined in three dimensions, each with direct neighbours.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Weights are the treasure', body: 'Training may have cost a fortune, and the result is one file. Encrypt it at rest, limit who can read it, and log every access. In a device that others hold in their hands, assume that a determined person can get at it.' },
      { name: 'Copying by asking', body: 'Somebody can send many questions to a service and train their own model on the answers. Limits on the number of requests, and an eye on unusual patterns, make this slower and visible.' },
      { name: 'Leftovers in memory', body: 'If one customer’s program ends and the next one starts on the same card, memory must be cleared in between. Do not rely on it: check what your platform promises.' },
      { name: 'Changed weights', body: 'A weights file that was tampered with still loads and still answers. Compare a hash or signature before loading, as with firmware.' },
      { name: 'Rounded weights', body: 'Quantising changes behaviour a little. A safety test done with the large version does not count for the small one. Test what you ship.' },
    ] },
    ...technically('Encryption at rest and in transit leaves a gap: during the calculation, weights and inputs lie open in memory. **Confidential computing** closes part of it. A protected area for the program is extended to the accelerator, the traffic between processor and card is encrypted, and the card proves its identity and state with a signed statement before it receives data. NVIDIA describes this for the H100. It reduces the trust you need in the operator of the machine. You still trust the maker of the chip, its firmware, and the check of that statement, which has to be done by your own side.'),
  ],
  takeaways: [
    'AI chips are built around one operation: a table of weights times a list of numbers.',
    'Every weight has to be fetched from memory. For a single request, this takes far longer than calculating.',
    'Memory helps in three ways: more bandwidth, smaller numbers, and many requests that share each weight.',
    'BF16 keeps the range of FP32 and gives up precision. INT8 needs a scale, and is often good enough for use.',
    'GPUs are flexible, TPUs are large grids for data centres, NPUs are small and frugal.',
    'A peak figure means little without its number format, its conditions and the bandwidth beside it.',
  ],
  check: { questions: [
    ask('double', 'scenario', 'A chat service runs on your own computer for one person. The model has 7 GB, and memory delivers 70 GB/s. You may double one thing. Which gives twice as many words a second?',
      wrong('The number of multipliers', 'They wait for memory already. Twice as many would wait together.'),
      right('The memory bandwidth', 'One pass needs all 7 GB, so there are about ten passes a second. With twice the bandwidth there are twenty.'),
      wrong('The size of the memory', 'The model fits already. Empty space does not make anything faster.')),
    ask('bf16', 'choice', 'What is the difference between BF16 and FP16?',
      right('BF16 has the larger range, FP16 the finer steps', 'BF16 gives 8 bits to the exponent and 7 to the fraction, FP16 gives 5 and 10.'),
      wrong('BF16 needs half the memory', 'Both have 16 bits, so they take the same space.'),
      wrong('BF16 holds whole numbers only', 'That would be an integer format such as INT8. BF16 is a floating-point format.')),
    ask('batch-why', 'concept', 'Why is it cheaper to handle 100 requests together than one after the other?',
      wrong('Because the calculators run at a higher clock then', 'The clock stays the same or even falls a little with the heat.'),
      wrong('Because only a hundredth of the weights is needed for each request', 'Every request needs all weights of a dense model.'),
      right('Because each weight is fetched once and used 100 times', 'The expensive journey from memory is shared by all of them.')),
    ask('tops', 'scenario', 'Two laptops are advertised with 45 and 50 TOPS. Your quantised model runs faster on the one with 45. What is the most likely reason?',
      wrong('The model has too few layers for 50 TOPS', 'The number of layers does not decide which peak can be used.'),
      right('The first has faster memory, and your model is limited by that', 'TOPS describe the calculators alone. A model with many weights hardly gets near this figure.'),
      wrong('TOPS are measured downwards, so less is better', 'More operations a second would be better, if they could be fed.')),
    ponder('estimate', 'practice', 'A laptop has an NPU with 40 TOPS and a memory with 100 GB/s (assumed). A model has 3 billion weights in INT8. Estimate the largest number of passes a second for one user, and say what limits it. What changes with 4 bits for each weight?', 'The weights take 3 GB. At 100 GB/s, one pass needs 30 ms, so at most 33 passes a second. The arithmetic is 6 billion operations. With 40 trillion a second, that takes 0.15 ms. Memory is the limit by a factor of 200. With 4 bits, the model has 1.5 GB, one pass takes 15 ms, and 67 passes a second are possible at best. The quality has to be tested again after that change, because the weights are coarser.'),
    ponder('buyer', 'concept', 'Why did chips made for games become the usual hardware for artificial intelligence, and why are other designs built all the same?', 'Colouring the points of a picture and multiplying tables have the same shape: the same simple sum on very many independent numbers. Graphics processors had thousands of calculators and wide memory for it, they could be programmed freely, and they were on sale. But they also contain parts that a neural network never uses. A chip with large fixed grids does the same multiplication with less energy and less area. It pays with flexibility: if the next kind of model needs another operation, the general chip can still do it.'),
  ] },
  related: [
    { label: 'How a machine learns', to: '/learn/how-machines-learn', why: 'Where the weights come from.' },
    { label: 'Inside a GPU', to: '/learn/inside-a-gpu', why: 'Threads, groups in step, and the roofline.' },
    { label: 'CPU and GPU', to: '/visualizations/cpu-and-gpu', why: 'The same work on both, with the part that cannot be split.' },
    { label: 'Floating point, bit by bit', to: '/visualizations/floating-point-bits', why: 'Give the bits to range or to precision, and see the gaps.' },
    { label: 'Memory technologies', to: '/learn/memory-technologies', why: 'Static, dynamic and stacked memory.' },
    { label: 'Cache and RAM', to: '/visualizations/memory-hierarchy', why: 'Why using a number again is worth so much.' },
  ],
  references: [
    cite('googleTpu', 'The first TPU: its grid, its peak, its memory, and that four of six applications were limited by memory.'),
    cite('h100', 'Bandwidth, capacity, power and peak figures of the H100, with the footnote about sparsity.'),
    cite('hopper', 'Figures without sparsity, five stacks of HBM, and confidential computing on the card.'),
    cite('bfloat', 'The layout of BF16, why range matters more than precision, and the area of multipliers.'),
    cite('fp8Formats', 'The proposal of the two FP8 formats and their largest values.'),
    cite('megatron', 'Three ways of dividing a model, and 52% of the peak on 3,072 GPUs.'),
    cite('ironwood', 'Memory, bandwidth, speed and pod size of TPU7x.'),
    cite('tpuSystem', 'The size of the grids in several generations of TPUs, and sums kept in FP32.'),
    cite('copilotNpu', 'The demand for more than 40 TOPS, and the small number formats of NPUs.'),
  ],
} satisfies Lesson
