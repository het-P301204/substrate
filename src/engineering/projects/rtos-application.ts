import { block, breadboard, bug, cite, compiledEsp, esp32, part, pin, project, source, sum, test } from './write'

const code = `#include <Arduino.h>
#include <esp_timer.h>

const int SENSOR = 34, HEATER = 25, LED = 2;

struct Sample { int64_t at; float celsius; };
QueueHandle_t samples;                // sampler -> controller
SemaphoreHandle_t guard;              // protects the values below
struct { float celsius, duty; int64_t worstLate; uint32_t lost; } shared;

const float GOAL = 40.0f, KP = 12.0f, KI = 0.4f, DT = 0.1f;

void sampler(void *) {                // every 10 ms, highest priority
  const int64_t period = 10000;       // microseconds
  TickType_t wake = xTaskGetTickCount();
  vTaskDelayUntil(&wake, 1);          // begin exactly on a tick
  int64_t expected = esp_timer_get_time();
  float smooth = NAN;
  for (int n = 0;; n++) {
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(10));
    expected += period;
    int64_t late = esp_timer_get_time() - expected;
    float volts = analogReadMilliVolts(SENSOR) / 1000.0f;
    float celsius = (volts - 0.5f) * 100;
    smooth = isnan(smooth) ? celsius : smooth + 0.1f * (celsius - smooth);
    bool lost = false;
    if (n % 10 == 9) {                // every tenth: one sample for the controller
      Sample s = {esp_timer_get_time(), smooth};
      lost = xQueueSend(samples, &s, 0) != pdTRUE;   // never wait here
    }
    if (xSemaphoreTake(guard, pdMS_TO_TICKS(1)) == pdTRUE) {
      if (late > shared.worstLate) shared.worstLate = late;
      if (lost) shared.lost++;
      xSemaphoreGive(guard);
    }
  }
}

void controller(void *) {             // runs when a sample arrives
  float sum = 0;
  Sample s;
  for (;;) {
    float duty = 0;                   // no sample for half a second: heater off
    if (xQueueReceive(samples, &s, pdMS_TO_TICKS(500)) == pdTRUE && s.celsius > -20 && s.celsius < 90) {
      float error = GOAL - s.celsius;
      sum = constrain(sum + KI * error * DT, 0.0f, 100.0f);
      duty = constrain(KP * error + sum, 0.0f, 100.0f);
    } else {
      sum = 0;
    }
    analogWrite(HEATER, (int)(duty * 2.55f));
    xSemaphoreTake(guard, portMAX_DELAY);
    shared.celsius = s.celsius;
    shared.duty = duty;
    xSemaphoreGive(guard);
  }
}

void reporter(void *) {               // slow and unimportant
  for (;;) {
    xSemaphoreTake(guard, portMAX_DELAY);
    auto copy = shared;               // copy quickly, print slowly
    xSemaphoreGive(guard);
    Serial.printf("%.1f C  %.0f%%  worst late %lld us  lost %u  stack %u\\n", copy.celsius, copy.duty,
                  copy.worstLate, (unsigned)copy.lost, (unsigned)uxTaskGetStackHighWaterMark(NULL));
    vTaskDelay(pdMS_TO_TICKS(1000));
  }
}

void heartbeat(void *) {              // lowest priority: if it blinks, all others found time to rest
  pinMode(LED, OUTPUT);
  for (;;) {
    digitalWrite(LED, !digitalRead(LED));
    vTaskDelay(pdMS_TO_TICKS(500));
  }
}

void setup() {
  Serial.begin(115200);
  analogWrite(HEATER, 0);
  samples = xQueueCreate(4, sizeof(Sample));
  guard = xSemaphoreCreateMutex();
  configASSERT(samples && guard);
  xTaskCreatePinnedToCore(sampler, "sampler", 4096, NULL, 5, NULL, 1);
  xTaskCreatePinnedToCore(controller, "controller", 4096, NULL, 4, NULL, 1);
  xTaskCreatePinnedToCore(reporter, "reporter", 4096, NULL, 2, NULL, 1);
  xTaskCreatePinnedToCore(heartbeat, "heartbeat", 2048, NULL, 1, NULL, 1);
}

void loop() { vTaskDelete(NULL); }    // this task is not needed
`
export default project({
  id: 'rtos-application',
  objective: 'Hold a small heating plate at 40 °C with four tasks on FreeRTOS, and prove with numbers that the most urgent one is never late.',
  requirements: ['The sensor is read every 10 ms, never more than 1 ms late.', 'The heater is off within 0.6 s when samples stop coming.', 'Printing, however slow, never disturbs measuring.', 'No task uses more than three quarters of its stack.', 'The temperature stays within 1 °C of the goal after five minutes.'],
  diagram: { label: 'Four tasks with different priorities. The sampler sends values through a queue to the controller. Shared values are protected by a mutex and read by a reporter.', nodes: { sampler: ['Sampler, priority 5', 0, 0, 'code'], queue: ['Queue, 4 places', 1, 0, 'connection'], controller: ['Controller, priority 4', 2, 0, 'code'], shared: ['Shared values, mutex', 1, 1, 'connection'], reporter: ['Reporter, priority 2', 2, 1, 'code'], heartbeat: ['Heartbeat, priority 1', 0, 1, 'code'], led: ['LED on the board', 0, 2, 'machines'], heater: ['MOSFET and heater', 3, 0, 'matter'] }, links: ['sampler>queue: 10 a second', 'queue>controller', 'controller>heater: PWM', 'controller>shared', 'sampler>shared', 'shared>reporter', 'heartbeat>led: blinks'] },
  blocks: [
    block('sampler', 'Sampler', 'Reads the sensor every 10 ms.', 'The highest priority, because a late sample is a wrong sample. It never waits for anybody.'), block('queue', 'Queue', 'Carries copies from one task to another.', 'Whoever reads from an empty queue sleeps until something arrives.'), block('controller', 'Controller', 'Calculates the heating power.', 'It is driven by samples. Without them it switches off after half a second.'), block('shared', 'Shared values', 'What the others may look at.', 'A mutex makes sure that nobody reads while somebody writes.'),
    block('reporter', 'Reporter', 'Prints once a second.', 'Copies first, releases the mutex, and prints afterwards.'), block('heartbeat', 'Heartbeat', 'Blinks when nobody else wants the processor.', 'If the blinking stops, a more important task is hogging it.'), block('led', 'LED on the board', 'Shows the heartbeat.', 'Twice a second it changes. You need no tool to read it.'), block('heater', 'MOSFET and heater', 'Does the work.', 'A power resistor on a small metal plate, with the sensor beside it.'),
  ],
  parts: [
    esp32, part('TMP36 temperature sensor', 1, 'Glued to the plate.', 'temperature-sensor', cite('tmp36', 'Output and range.')), part('Resistor 22 Ω, 10 W', 1, 'The heater, at 12 V.', 'resistor'), part('N-type MOSFET for 3.3 V gates', 1, 'As in the lighting project.', 'mosfet'), part('Resistors 100 Ω, 10 kΩ and 100 kΩ', 1, 'Gate resistor, gate to ground, and sensor pin to ground.', 'resistor'), part('Thermal fuse 72 °C', 1, 'In series with the heater, on the plate.'), part('12 V supply, 1 A', 1, '', 'bench-supply'), breadboard,
  ],
  circuit: ['12 V, thermal fuse, heating resistor, drain. Source to ground. Gate through 100 Ω to pin 25, with 10 kΩ to ground.', 'The sensor runs from 3.3 V, with its output on pin 34 and 100 nF beside it. A resistor of 100 kΩ from pin 34 to ground is not optional either: if the sensor comes loose, the pin falls to 0 V. That reads as far below −20 °C, and the heater goes off.', 'The thermal fuse is not optional. It works when the program does not.'],
  sums: [sum('Heating power', '12² ÷ 22', '6.5 W'), sum('Current', '12 V ÷ 22 Ω', '0.55 A'), sum('Load of the sampler', '0.1 ms ÷ 10 ms', '1% of one core'), sum('Limit for four tasks by the rule of Liu and Layland', '4 × (2^(1/4) − 1)', '75.7%. Below that, all deadlines are certain on one core. We are far below'), sum('Room in the queue', '4 × 100 ms', '0.4 s before samples are lost')],
  pins: [pin('34', 'Sensor output', 'Analog input, with 100 kΩ to ground'), pin('25', '100 Ω, then gate', 'PWM'), pin('2', 'LED on the board', 'Heartbeat')],
  architecture: ['Priority follows urgency, not importance. The sampler is not more important than the controller, but it has less time.', 'Data moves through a queue as a copy. No task ever holds a pointer into another one.', 'The mutex is held for microseconds. Printing takes milliseconds, and happens outside it.', 'Every task can say what happens when its partner dies. The controller switches the heater off.', 'The program measures its own lateness and its stacks. A claim about time without a measurement is a hope.'],
  code: [source('rtos-application.ino', code, [['vTaskDelayUntil(&wake, pdMS', 'Counts from the last planned moment, so small delays do not add up.'], ['!= pdTRUE;   // never wait', 'Waiting time zero. If the queue is full, the sample is lost and counted.'], ['no sample for half', 'The safe value is set first. Only a good sample can raise it.'], ['sum + KI * error * DT, 0.0f', 'The memory of the controller has limits. Without them it would wind up while heating from cold.'], ['copy quickly, print', 'The most useful habit with a mutex.'], ['configASSERT', 'If memory was too short, stop here, and not somewhere strange later.'], ['NULL, 5, NULL, 1', 'Name, stack size, priority 5, and core 1. The radio lives on core 0.']])],
  checked: compiledEsp + ' The control values are a starting point, calculated for a plate that warms by roughly a degree in some seconds. Yours will need tuning.',
  assembly: ['Glue resistor, sensor and thermal fuse close together on a small aluminium plate.', 'Test the program first with an LED on pin 25, and warm the sensor with your fingers.', 'Connect the 12 V last, and stay beside it.'],
  tests: [test('Watch the messages for ten minutes.', '“worst late” stays below 1000 µs. “lost” stays 0.'), test('Add a loop that wastes 5 ms to the reporter.', 'Nothing changes for the sampler. Move it into the sampler and make it 15 ms: now the lateness grows with every round.'), test('Give the reporter priority 6, with a loop in it that wastes 5 ms.', 'Now the sampler is late, by up to 5 ms. Put it back.'), test('Pull out the sensor.', 'The value leaves the allowed range, and the heater goes off within half a second.'), test('Disconnect the 12 V first. Then comment out one xSemaphoreGive.', 'Controller and reporter stop for ever. The heater output stays at its last value, which is why the 12 V must be off. The sampler goes on, because it waits only 1 ms. You have built a deadlock. Undo it.')],
  debugging: [bug('It restarts with “stack canary”', 'A task ran out of stack. printf needs a lot. Give it 4,096 bytes or more.'), bug('The blinking stops', 'A task with a higher priority never sleeps. Look for a loop without a delay or a waiting call.'), bug('The temperature swings by several degrees', 'Lower KP by half, then raise KI slowly.')],
  security: ['Safety does not rest on software alone: the thermal fuse works without it.', 'If the goal is ever set over a network, check it in the controller and not in the task that receives it.', 'Tasks on this chip share all memory. One bug can overwrite any other task. Chips with memory protection can prevent that.'],
  improvements: ['Compare vTaskDelay with vTaskDelayUntil over an hour.', 'Draw the tasks on a logic analyser: each sets its own pin while it runs.', 'Replace the mutex by a second queue, and discuss which is clearer.'],
  safety: 'The heater can burn you, and can start a fire if it gets no control. Use the thermal fuse, a surface that cannot burn, and never leave it alone.',
  references: [cite('freertosTasks', 'Tasks, priorities and exact periods.'), cite('freertosQueues', 'Queues as copies.'), cite('freertosSharing', 'Mutexes, deadlock and priority inheritance.'), cite('esp32', 'Two cores and the timer.')],
})
