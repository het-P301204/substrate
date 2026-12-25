import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'inside-a-gpu',
  intro: {
    what: 'A graphics processing unit (GPU) is a processor with thousands of simple calculators. They work in groups, and every member of a group does the same thing at the same time, each with its own data.',
    why: 'A picture on a 4K screen has eight million points, and a game wants sixty new pictures a second. Each point needs dozens to thousands of small sums. That is far too much for eight clever cores, and yet each sum by itself is trivial.',
    problem: 'How do you keep thousands of calculators busy, when each of them needs data from a memory that answers slowly? The answer shapes the whole chip, and also decides which work it suits and which it does not.',
    where: 'In every phone and nearly every computer, often in the same chip as the processor. As a separate card in gaming PCs and workstations, and by the thousand in data centres for artificial intelligence.',
    engineer: 'You will be able to judge whether a task would run faster on a GPU, understand words such as warp, compute unit and VRAM, and see why the most expensive part of an AI accelerator is often its memory.',
  },
  simple: [
    { type: 'statement', text: 'Paint a mosaic with eight million tiles. Would you hire eight master painters, or a school of four thousand children with one crayon each?' },
    'If every tile needs an artistic decision that depends on the one before, take the masters. But if the rule is simple, “tile number n gets the colour that this formula says”, the children win by far. No child is quick. All of them together are.',
    'A [[core]] of an ordinary processor is a master: it guesses, reorders, and handles surprises. A GPU is the school. Its calculators have almost no judgement of their own. One teacher stands in front of each class of about thirty and calls out: “Everybody, multiply! Everybody, add!” And each child does it with their own number.',
    'You can also see where it goes wrong. If the teacher says “those with a red crayon draw a circle, the others a square”, the class has to do it **one after the other**. While the first half draws circles, the second half waits.',
    'And someone has to bring the paper. Four thousand children use it up at an incredible rate. So a GPU has memory of its own that is made to deliver huge amounts at once.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Thread', body: 'One small piece of work, for example the colour of one point. There can be millions.', term: 'kernel-thread' },
      { name: 'Group in step', body: 'Threads that run the same instruction together. NVIDIA calls it a warp and uses 32, others say wavefront or subgroup.' },
      { name: 'Compute unit', body: 'One “classroom”: calculators, registers, a little fast memory, and something that hands out instructions. NVIDIA’s name is streaming multiprocessor.' },
      { name: 'Shader', body: 'A small program for a GPU. The first ones calculated light and shade, and the name has stayed.' },
      { name: 'VRAM', body: 'The memory of a graphics card, tuned for bandwidth.' },
      { name: 'GPGPU', body: 'Using a GPU for sums that have nothing to do with pictures.' },
    ] },
    'Three processors, three purposes. The word “core” means something different in each row, which is why advertisements can be misleading.',
    { type: 'table', id: 'processor-kinds' },
    { type: 'compare', id: 'cpu-gpu' },
  ],
  inside: [
    { type: 'walk', title: 'From a game world to a picture', diagram: {
      label: 'The processor sends a list of commands. Corner points are placed, triangles are turned into points of the picture, each point is coloured, and the result goes to memory and to the screen.',
      nodes: { cpu: ['Processor', 0, 0, 'code'], commands: ['Command reader', 1, 0, 'code'], vertex: ['Place corners', 2, 0, 'logic'], raster: ['Find the points', 3, 0, 'logic'], pixel: ['Colour each point', 3, 1, 'logic'], merge: ['Test and blend', 2, 1, 'logic'], vram: ['Picture in VRAM', 1, 1, 'connection'], screen: ['Screen', 0, 1, 'machines'] },
      links: ['cpu>commands: draw this', 'commands>vertex', 'vertex>raster: triangles', 'raster>pixel: fragments', 'pixel>merge: colours', 'merge>vram', 'vram>screen'],
    }, steps: [
      { title: 'A list of orders', body: 'The game runs on the processor. It does not draw anything itself. It writes a list: use these shapes, these pictures for the surfaces, this program for the light, and draw.', technical: 'Command buffers in shared memory. The driver translates the calls of Vulkan, Direct3D or Metal into the language of this one GPU.', at: ['cpu', 'commands'] },
      { title: 'Place the corners', body: 'All things in the scene are made of triangles. For each corner, the GPU calculates where it appears on the screen, from where the player is standing.', technical: 'The vertex shader: mostly a multiplication of a 4×4 matrix with a vector, for every corner, independently of all others.', at: ['vertex'] },
      { title: 'Which points are covered?', body: 'Now it finds out which points of the picture lie inside each triangle. This is so frequent and so simple that a special circuit does it.', technical: 'Rasterisation produces fragments, in blocks of 2 × 2, and interpolates the values of the corners.', at: ['raster'] },
      { title: 'Colour each point', body: 'For every covered point, a small program runs: what is the surface like, where does the light come from, is there a shadow? This is where most of the work lies, and all points can be done at the same time.', technical: 'The fragment or pixel shader. Textures are read and filtered by special units beside the calculators.', at: ['pixel'] },
      { title: 'What is in front?', body: 'If a wall stands before a tree, the tree must not be seen. Each point remembers how far away it is, and only the nearer one stays. Glass is mixed with what is behind it.', technical: 'Depth test and blending. The test is done as early as possible, so that hidden points are never coloured at all.', at: ['merge'] },
      { title: 'Show it', body: 'The finished picture lies in the card’s memory, and is sent to the screen line by line. Meanwhile the next one is begun.', at: ['vram', 'screen'] },
    ] },
    'That is **rendering**, and its order of steps is the **graphics pipeline**. The two steps with programs, corners and points, run on the same calculators. Early GPUs had separate ones for each. When they were merged into general ones, it became clear that they could calculate anything, not only pictures.',
  ],
  deep: [
    ...simply(
      'What else is made of millions of equal, independent sums? Weather, where the air is divided into boxes. Films, where every frame is compressed in small squares. And above all **neural networks**. They consist almost entirely of multiplying huge tables of numbers and adding up the results. That is why the chips that were built for games became the engines of artificial intelligence.',
      'There is an even more specialised cousin, the **neural processing unit** (NPU). It can do little else but multiply tables of small numbers, but does so with very little energy. It sits in phones and laptops, and blurs the background of your video call without emptying the battery.',
      'So why do we still need ordinary processors? Because most programs are not mosaics. “Wait for the user, look up a name, decide, open a file” is one long chain of decisions. A GPU would be terribly slow at that, and it cannot run an operating system.',
      { type: 'expand', title: 'Why must data be sent to the card first?', text: 'A separate graphics card has its own memory. What the processor has must first travel over the PCI Express slot, which is much slower than the card’s memory. For a small task, the journey takes longer than the sum. In phones and many laptops, both share one memory, and there is no journey.' },
    ),
    ...technically(
      '**SIMD and SIMT.** On a CPU, one [[simd|SIMD]] instruction works on a vector of fixed width, and the programmer sees the vector. A GPU presents **threads**: each has its own registers and may take its own branch, while the hardware runs 32 of them in lockstep. NVIDIA calls this **single instruction, multiple threads** (SIMT). If the threads of a warp disagree at a branch, both sides are executed in turn, with the others masked. This is **divergence**, and in the worst case it costs a factor of 32.',
      '**Threads, blocks, grid.** In CUDA, a function for the GPU is called a kernel (it has nothing to do with the kernel of an operating system). It is started for a **grid** of **blocks**. All threads of a block run on the same streaming multiprocessor and can share its fast memory. Blocks must not depend on each other, so the same program runs on a chip with one multiprocessor or with a hundred.',
      { type: 'code', language: 'cpp', title: 'A tiny CUDA kernel', code: '__global__ void brighten(const float *in, float *out, int n, float gain) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) out[i] = in[i] * gain;\n}\n\n// started from the processor, with 256 threads in each block:\n// brighten<<<(n + 255) / 256, 256>>>(in, out, n, 1.2f);', notes: [
        { line: 2, text: 'Every thread runs the same text and finds out here which element is its own.' },
        { line: 3, text: 'The last block may have more threads than there are elements left. Without this check, they would write past the end.' },
        { line: 7, text: 'Number of blocks, rounded up, and threads for each block. 256 is a multiple of 32, so no warp has empty places.' },
      ] },
      '**Hiding latency.** A CPU fights waiting with large caches and prediction. A GPU has a different plan: each multiprocessor holds many warps at once, and when one waits for memory, it runs another in the very next cycle. That needs enormous register files instead of enormous caches. In NVIDIA’s Ampere design, one multiprocessor completes up to 128 single-precision operations per clock, and has 128 KB of combined first-level cache and shared memory. The GeForce RTX 3080 has 68 of them: 68 × 128 × 1.71 GHz ≈ 14.9 trillion operations a second, counted as 29.8 trillion because a multiply-add is two.',
      '**Bandwidth** is the usual limit. The model of the “roofline” compares what the calculators could do with what the memory can feed:',
      { type: 'formula', tex: 'P = \\min\\left(F,\\; I \\cdot B\\right)', inputs: [
        { symbol: 'F', name: 'peak of the calculators', unit: 'FLOP/s', min: 1e12, max: 1e14, value: 2.98e13, log: true },
        { symbol: 'B', name: 'memory bandwidth', unit: 'B/s', min: 5e10, max: 5e12, value: 7.6e11, log: true },
        { symbol: 'I', name: 'operations done with each byte fetched', unit: 'FLOP/B', min: 0.1, max: 200, value: 4, log: true },
      ], result: { symbol: 'P', name: 'reachable speed', unit: 'FLOP/s', of: (v) => Math.min(v.F, v.I * v.B) }, say: (v, r) => `${Math.round((100 * r) / v.F)}% of the peak. ${v.I * v.B < v.F ? `Memory is the limit. It would take ${(v.F / v.B).toPrecision(2)} operations for each byte to keep all calculators busy.` : 'The calculators are the limit. More bandwidth would not help.'} The starting values are those of a GeForce RTX 3080.` },
      '**Matrix units and NPUs.** Google’s first Tensor Processing Unit is a clean example: a grid of 256 × 256 multipliers for 8-bit numbers, 65,536 in all, with a peak of 92 trillion operations a second. Values flow through the grid from neighbour to neighbour, so each number fetched from memory is used many times. GPUs contain smaller units of this kind today, and NPUs consist of little else.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'NVIDIA’s designs', body: 'How clusters, multiprocessors and warps are arranged, according to the maker’s own papers.', to: '/how-things-work/case-studies/nvidia-gpus' },
      { title: 'One card, taken apart', body: 'The GeForce RTX 3050, and why the same name stands for different products.', to: '/how-things-work/case-studies/rtx-3050' },
      { title: 'Shared memory', body: 'In Apple’s chips, processor and graphics use one memory, and nothing has to be copied.', to: '/how-things-work/case-studies/apple-silicon' },
      { title: 'Phone', body: 'It draws in small tiles that fit into fast memory on the chip, because each trip to main memory costs energy.', to: '/how-things-work/smartphone' },
      { title: 'Not a job for a GPU', body: 'Compiling a program, running a web server or a spreadsheet: many decisions, little equal work.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A GPU: a scheduler hands blocks to compute units. Each has shader cores, registers and shared memory. Behind them lie a shared cache, memory controllers and VRAM. Fixed units help with graphics.',
      nodes: { host: ['Link to the processor', 0, 0, 'connection'], scheduler: ['Work distributor', 1, 0, 'code'], unit: ['Compute unit', 2, 0, 'logic'], cores: ['Shader cores', 3, 0, 'logic'], shared: ['Shared memory', 3, 1, 'connection'], fixed: ['Fixed units', 1, 1, 'logic'], l2: ['Level 2 cache', 2, 1, 'connection'], vram: ['VRAM', 2, 2, 'matter'] },
      links: ['host>scheduler', 'scheduler>unit: blocks', 'unit>cores: instructions', 'cores<>shared', 'unit<>l2', 'fixed<>l2', 'l2<>vram'],
    }, components: [
      { id: 'host', name: 'Link to the processor', purpose: 'Brings commands and data.', how: 'PCI Express for cards, a direct connection inside a combined chip.', inputs: 'Command lists, pictures, tables', outputs: 'Results', connects: 'Processor and work distributor', topic: 'bus-architecture' },
      { id: 'scheduler', name: 'Work distributor', purpose: 'Hands out blocks of threads.', how: 'Gives each free compute unit the next block. Nobody knows in which order.', inputs: 'A grid of work', outputs: 'Blocks', connects: 'All compute units', topic: 'gpu-architecture' },
      { id: 'unit', name: 'Compute unit', purpose: 'One classroom.', how: 'Holds many groups of threads, and picks one in each tick whose data is there.', technical: 'NVIDIA’s streaming multiprocessor, AMD’s compute unit, Intel’s Xe core, Apple’s GPU core. Several of them form a cluster with its own raster unit.', inputs: 'Blocks of threads', outputs: 'Results', connects: 'Work distributor, caches', topic: 'gpu-architecture' },
      { id: 'cores', name: 'Shader cores', purpose: 'Calculate.', how: 'Each does one multiply-and-add in every tick, for one thread of the group.', technical: 'NVIDIA’s “CUDA cores” are these. They are lanes of a wide unit and not cores in the sense of a CPU: they do not fetch instructions of their own.', inputs: 'Numbers from registers', outputs: 'Numbers to registers', connects: 'Registers and shared memory', topic: 'gpu-architecture' },
      { id: 'shared', name: 'Shared memory', purpose: 'A blackboard for one block.', how: 'Threads of a block exchange values here without going to VRAM.', inputs: 'Values', outputs: 'Values', connects: 'Shader cores', common: 'Around a hundred kilobytes for each unit', topic: 'gpu-architecture' },
      { id: 'fixed', name: 'Fixed units', purpose: 'Do frequent things in hardware.', how: 'Find covered points, filter textures, test depth, follow rays, compress video.', technical: 'In NVIDIA’s designs, the units for textures, rays and small matrices (tensor cores) sit inside each compute unit. They are drawn apart here only to show them.', inputs: 'Triangles, textures, matrices', outputs: 'Points, colours, products', connects: 'Compute units and cache', topic: 'gpu-architecture' },
      { id: 'l2', name: 'Level 2 cache', purpose: 'Saves trips to VRAM.', how: 'Shared by all units. Neighbouring points often need the same texture.', inputs: 'Lines from VRAM', outputs: 'Data', connects: 'All units and the memory controllers', topic: 'cache-memory' },
      { id: 'vram', name: 'VRAM', purpose: 'Holds pictures, shapes and tables.', how: 'GDDR chips around the processor, or HBM stacks beside it.', technical: 'The RTX 3080 reaches 760 GB/s, more than eight times what two channels of DDR5-5600 deliver. Latency is no better.', inputs: 'Data from the processor and results', outputs: 'Data', connects: 'Memory controllers, screen output', common: '8 to 32 GB on cards for PCs', topic: 'main-memory' },
    ] },
  ],
  system: [
    'A GPU never works alone. The processor prepares the work, the driver translates it, and the results come back or go to the screen. Good programs keep both busy: while the GPU draws picture 7, the processor prepares picture 8.',
    { type: 'mermaid', label: 'Sequence between program, driver, graphics processor and screen for one frame.', caption: 'The processor does not wait. It hands over a list and goes on.', code: `sequenceDiagram
  participant P as Program
  participant D as Driver
  participant G as GPU
  participant S as Screen
  P->>D: draw these things
  D->>G: command list
  P->>P: prepare the next picture
  G->>G: millions of threads
  G-->>D: interrupt: finished
  G->>S: show it` },
    'For the end of a task, the GPU sends an [[interrupt]]. For the data, it uses [[dma|DMA]] and fetches it from main memory itself.',
  ],
  security: [
    'A GPU serves several programs at once, and it can read main memory. Both call for care.',
    { type: 'concepts', items: [
      { name: 'Leftovers in memory', body: 'If VRAM is not cleared before it is handed to another program, that program can read what was there: a window, a document, parts of a neural network. Drivers have to clear it.' },
      { name: 'A guard at the bus', body: 'An [[mmu|translation unit]] for devices makes sure that the card reaches only the memory that was meant for it.' },
      { name: 'Web pages with access', body: 'Browsers let pages use the GPU, but check every command first and run the graphics part in a process of its own.' },
      { name: 'Heat and time', body: 'A program that keeps the GPU too long can freeze the picture. Systems therefore restart the driver if it does not answer for a few seconds.' },
    ] },
  ],
  takeaways: [
    'A GPU has thousands of simple calculators that work in groups, in step.',
    'It suits work that consists of many equal, independent pieces: points of a picture, cells of a simulation, numbers of a neural network.',
    'Threads are bundled into groups of 32, blocks and a grid. If the members of a group disagree, they have to wait for each other.',
    'It hides slow memory by switching to other threads, not by guessing.',
    'Memory bandwidth is often the real limit, which explains GDDR and HBM.',
    'An NPU goes one step further: fewer abilities, and less energy for each sum.',
  ],
  check: { questions: [
    ask('which-job', 'choice', 'Which of these jobs suits a GPU best?',
      right('Making ten million points of a photo brighter', 'The same small sum for each point, and none depends on another.'),
      wrong('Following a chain of links from page to page', 'Each step has to wait for the last. Only one thread could work.'),
      wrong('Running the operating system', 'It consists of decisions, interruptions and waiting, which is what a CPU is built for.')),
    ask('divergence-q', 'concept', 'In a group of 32 threads, one takes the “if” branch and 31 the “else” branch. What happens?',
      wrong('Each runs its own branch at the same time', 'The group has only one stream of instructions.'),
      right('Both branches are run one after the other, and those not concerned wait', 'The single thread makes 31 others stand still for a while.'),
      wrong('The single thread is moved to another group', 'Ordinary hardware does not do that. Programmers try to sort the work beforehand.')),
    ask('not-faster', 'scenario', 'Someone moves a small calculation of 1,000 numbers to a graphics card, and it becomes slower. What is the most likely reason?',
      wrong('Graphics cards calculate less exactly', 'They follow the same standard for fractions. And exactness is not the question here.'),
      right('The journey to the card and back takes longer than the calculation', 'Starting a task on the GPU costs microseconds. A CPU has finished 1,000 sums by then.'),
      wrong('The card has too little memory', '1,000 numbers are a few kilobytes.')),
    ponder('estimate-frame', 'practice', 'A picture has 8.3 million points, 60 pictures a second are wanted, and each point needs 2,000 operations. How many operations a second is that, and could a CPU core with 100 billion a second do it?', '8.3 million × 60 × 2,000 is about 1 trillion operations a second. A core with 100 billion would need ten times as long, and even eight cores would not quite manage it, with nothing left for the game itself. A graphics card with a peak of some ten trillion does it with room to spare, even if it reaches only a part of its peak.'),
    ponder('why-ai', 'concept', 'Why did hardware that was made for games turn out to be right for neural networks?', 'Both consist of very many equal sums on large tables. In a game, corner points are multiplied by matrices. In a neural network, activations are multiplied by weights, which are also matrices. In both cases, the pieces hardly depend on each other, and much data has to be moved for each second of work. When GPUs became freely programmable, researchers could use them without any new chips. Later, makers added units for small matrices and numbers with fewer bits, because networks tolerate rounding better than pictures do.'),
  ] },
  related: [
    { label: 'CPU and GPU', to: '/visualizations/cpu-and-gpu', why: 'The same work on both, with a part that cannot be split.' },
    { label: 'Memory technologies', to: '/learn/memory-technologies', why: 'What GDDR and HBM do differently.' },
    { label: 'CPU, GPU and NPU', to: '/systems/tables#processor-kinds', why: 'The three side by side.' },
  ],
  references: [
    cite('cudaModel', 'Threads, blocks, grids, warps and SIMT.'),
    cite('ampere', 'The inside of a streaming multiprocessor, and figures of the RTX 3080.'),
    cite('vulkanPipeline', 'The steps of the graphics pipeline.'),
    cite('googleTpu', 'A grid of 65,536 multipliers for neural networks.'),
  ],
} satisfies Lesson
