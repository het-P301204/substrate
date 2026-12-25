import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, test } from './write'

export default {
  id: 'scheduling-by-hand',
  objective: 'Work out who waits how long under five scheduling rules, and learn why there is no best one.',
  prerequisites: [need('CPU scheduling', '/learn/cpu-scheduling'), need('Processes and threads', '/learn/processes-and-threads'), need('Table: scheduling rules', '/systems/tables#scheduling-rules'), need('Drawing: who runs next?', '/visualizations/process-scheduling')],
  setup: ['Squared paper is best: one square for each unit of time, 13 in a row.', 'Four pens in different colours, one for each job.'],
  steps: [
    { title: 'Meet the four jobs', text: 'They arrive one after the other. The **waiting time** is the time a job is ready but not running: its end, less its arrival, less its length. The **response time** is how long it takes until the job runs for the first time.', output: `job   arrives   length   priority (1 is the most important)
A        0         6        2
B        1         4        1
C        2         2        3
D        3         1        4` },
    { title: 'First come, first served', text: 'Draw it: nobody is interrupted, and the queue decides. Then calculate the four waiting times and their average.', output: `A A A A A A B B B B C C D
waits:  A 0   B 5   C 8   D 9       average 5.5` },
    { title: 'Shortest job first', text: 'At time 0 only A is there, so A runs, and it is not interrupted. When it ends, all others have arrived, and the shortest goes first.', output: `A A A A A A D C C B B B B
waits:  A 0   B 8   C 5   D 3       average 4.0` },
    { title: 'Shortest remaining time', text: 'Now ask again at every tick: who has the least work left? A newcomer can push out the one who is running. If two are equal, the one who arrived first goes on.', output: `A B C C D B B B A A A A A
waits:  A 7   B 3   C 0   D 1       average 2.75` },
    { title: 'Round robin with a slice of 2', text: 'After two ticks, the running job goes to the end of the queue. A job that arrives at the same moment stands in front of it. This is the one where most people make a mistake, so write the queue down at every change.', output: `A A B B C C A A D B B A A
waits:  A 7   B 6   C 2   D 5       average 5.0
first answers after:  0, 1, 2 and 5   average 2.0` },
    { title: 'Priority', text: 'The most important job that is ready runs, and pushes out a less important one.', output: `A B B B B A A A A A C C D
waits:  A 4   B 0   C 8   D 9       average 5.25` },
    { title: 'Compare, and be the opponent', text: 'Look at the table. Then find a list of jobs that makes each rule look bad. Check your drawings in the visualization, where you can enter your own jobs.', output: `rule                     average wait   first answer   switches
first come               5.5            5.5            3
shortest job             4.0            4.0            3
shortest remaining       2.75           0.25           5
round robin, slice 2     5.0            2.0            6
priority                 5.25           4.25           4` },
  ],
  explanation: ['Short jobs first gives a short average, because a job that ends early shortens the wait of everybody behind it. The sum of all waits is what counts, and one long job at the front adds its length to all others.', 'Round robin does not have the best average here. Its strength is the first answer: everyone gets a turn soon. For a person at a keyboard, that matters more than the time when everything is finished.', 'The best rule needs to know how long each job will take. Real systems cannot know, so they guess from the past, or treat everyone by share.'],
  tests: [test('Add up the four waits under each rule, and divide by four.', 'You get the averages in the table.'), test('Count the squares of each colour.', 'Always 6, 4, 2 and 1. If not, a job got too much or too little.'), test('Try four equal jobs of length 4 that all arrive at 0, with first come, and with round robin and a slice of 1.', 'They end at 4, 8, 12 and 16, or at 13, 14, 15 and 16. Round robin finishes everyone late: the average rises from 10 to 14.5.'), test('Make A eight units long, and let three jobs of length 1 arrive at time 1.', 'First come: average wait 6.0. Shortest remaining time: 1.5.')],
  result: 'Five drawings, a table you calculated yourself, and four lists of jobs that expose the weakness of a rule.',
  real: ['A switch between two jobs costs time, a few microseconds, and empties caches. A slice that is too short makes a system busy with switching.', 'Real jobs stop to wait for drives, networks and people. A scheduler favours those that wait often, because they feel slow otherwise.', 'There are several cores, and moving a job to another one costs it its warm cache.'],
  checked: 'All drawings, waits and averages were calculated by a small program that follows the rules as they are written here.',
  improvements: ['Add 0.5 for every switch, and calculate again. Which rule loses most?', 'Let the priority of a waiting job rise by one for every four ticks. Does anybody still starve?', 'Do the same with two processors.'],
  references: [cite('ostepScheduling', 'The rules, and the two measures: finishing time and response time.'), cite('kernelEevdf', 'How Linux shares out a processor today.')],
} satisfies SystemProject
