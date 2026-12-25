import { describe, expect, it } from 'vitest'
import type { Board, Settings } from '../engine/types'
import { compile } from './language'
import { library, Micro } from './micro'
import { boards } from './parts'

const board = (items: Record<string, [kind: string, set?: Settings]>, ...wires: string[]): Board => ({ items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, set })), wires: wires.map((w) => w.split(' ') as [string, string]) })
const uno = board({ UNO1: ['uno'] })
/** Runs the text as setup(), and returns what it printed. */
const says = (body: string, before = '', b = uno) => { const m = new Micro(b, `${before}\nvoid setup() {\nSerial.begin(9600);\n${body}\n}\nvoid loop() { delay(1000); }`); m.advance(5); const r = m.read(); expect(r.fault, r.fault?.text).toBeUndefined(); return r.serial.trim().split('\n') }
const show = (e: string, before = '') => says(`Serial.println(${e});`, before)[0]
const faultIn = (source: string) => { const r = compile(source, library(boards.uno)); return 'fault' in r ? r.fault : undefined }
const crash = (body: string, before = '') => { const m = new Micro(uno, `${before}\nvoid setup() { ${body} }\nvoid loop() {}`); m.advance(2); return m.read().fault?.text ?? '' }

describe('the language', () => {
  it.each([
    ['7 / 2', '3'], ['-7 / 2', '-3'], ['7 % 3', '1'], ['7 / 2.0', '3.50'], ['1 + 2 * 3', '7'], ['(1 + 2) * 3', '9'], ['10 - 4 - 3', '3'], ['1 << 4 | 3', '19'], ['0x1F & 0b110', '6'], ['~5', '-6'], ['5 > 3 && 2 > 4', '0'], ['5 > 3 || 2 > 4', '1'], ['!0', '1'],
    ['3 > 2 ? 10 : 20', '10'], ['(int) 3.9', '3'], ['int(-3.9)', '-3'], ["'A'", 'A'], ["'A' + 1", '66'], ['255, HEX', 'FF'], ['5, BIN', '101'], ['3.14159, 4', '3.1416'], ['"a" + String(5)', 'a5'], ['String("hello").length()', '5'], ['map(512, 0, 1023, 0, 100)', '50'], ['constrain(300, 0, 255)', '255'], ['max(2, 3.5)', '3.50'], ['abs(-4)', '4'], ['sqrt(2)', '1.41'], ['32767 + 1', '-32768'], ['32768 + 1', '32769'], ['200 * 200', '-25536'], ['200L * 200', '40000'], ['1e3', '1000.00'],
  ])('%s prints %s', (e, expected) => expect(show(e)).toBe(expected))
  it('keeps numbers inside their type, as the chip would', () => {
    expect(says('byte b = 255; b++; Serial.println(b); unsigned int u = 0; u--; Serial.println(u); char c = 130; Serial.println(int(c)); bool x = 7; Serial.println(x);')).toEqual(['0', '65535', '-126', '1'])
    const esp = new Micro(board({ ESP1: ['esp32'] }), 'void setup() { int x = 32767; x++; Serial.println(x); }\nvoid loop() {}')
    esp.advance(0.1); expect(esp.read().serial).toBe('32768\n')
  })
  it('runs loops, choices, functions, lists and switches', () => {
    expect(says('int sum = 0; for (int i = 1; i <= 10; i++) { if (i == 5) continue; if (i == 9) break; sum += i; } Serial.println(sum);')).toEqual(['31'])
    expect(says('int n = 5; while (n > 0) n--; do { n++; } while (n < 3); Serial.println(n);')).toEqual(['3'])
    expect(says('Serial.println(fact(5)); hello("you");', 'long fact(int n) { if (n < 2) return 1; return n * fact(n - 1); }\nvoid hello(String who) { Serial.println("hi " + who); }')).toEqual(['120', 'hi you'])
    expect(says('int a[] = {3, 1, 2}; a[1] += 5; a[2]++; int s = 0; for (int i = 0; i < 3; i++) s += a[i]; Serial.println(s);')).toEqual(['12'])
    expect(says('for (int i = 0; i < 4; i++) Serial.println(name(i));', 'String name(int n) { switch (n) { case 0: return "zero"; case 1: case 2: return "few"; default: break; } return "many"; }')).toEqual(['zero', 'few', 'few', 'many'])
    expect(says('int n = 0; for (int i = 0; i < 6; i++) { switch (i % 3) { case 0: continue; case 1: n += 10; break; default: n += 1; } } Serial.println(n);')).toEqual(['22'])
  })
  it('knows scopes, static variables, #define and const', () => {
    expect(says('int x = 1; { int x = 2; Serial.println(x); } Serial.println(x); count(); count(); Serial.println(count()); Serial.println(LIMIT * 2);', '#define LIMIT 21 // most\nint count() { static int n = 0; n++; return n; }')).toEqual(['2', '1', '3', '42'])
    expect(faultIn('const int pin = 4;\nvoid setup() { pin = 5; }\nvoid loop() {}')).toMatchObject({ line: 2, text: expect.stringContaining('const') })
  })
  it('does not evaluate the second half of && and || when the first decides', () => {
    expect(says('if (false && hit()) {} if (true || hit()) {} Serial.println(hits);', 'int hits = 0;\nbool hit() { hits++; return true; }')).toEqual(['0'])
  })
  it('explains mistakes in plain words, on the right line', () => {
    const wrap = (line: string) => `void setup() {\n${line}\n}\nvoid loop() {}`
    for (const [line, words] of [['int x = 5', 'semicolon'], ['digitalwrite(13, HIGH);', 'Did you mean digitalWrite'], ['y = 3;', 'Nothing is called y'], ['if (3 = 4) {}', 'Only a variable'], ['int *p;', 'Pointers'], ['struct a {};', 'Structures'], ['pinMode(13);', 'takes 2'], ['Serial.prnt(1);', 'nothing called prnt'], ['int a = "x";', 'String'], ['delay;', 'add brackets'], ['int x = 08a;', 'neither a number']] as const) expect(faultIn(wrap(line)), line).toMatchObject({ line: 2, text: expect.stringContaining(words) })
    expect(faultIn(wrap('int a; if (a = 4) {}'))!.text).toContain('Use == here')
    expect(faultIn('void setup() {}')!.text).toContain('loop')
    expect(faultIn('#include <Magic.h>\nvoid setup() {}\nvoid loop() {}')!.text).toContain('Magic.h')
    expect(faultIn('void setup() {\nif (1) {\n}\nvoid loop() {}')).toBeDefined()
  })
  it('stops with a reason when something impossible happens', () => {
    expect(crash('int a[3]; int i = 3; a[i] = 1;')).toContain('from 0 to 2')
    expect(crash('int z = 0; int x = 5 / z;')).toContain('zero')
    expect(crash('f();', 'void f() { f(); }')).toContain('calling itself')
    expect(crash('digitalWrite(99, HIGH);')).toContain('no pin 99')
  })
})

describe('safety', () => {
  it('has no way out of the language', () => {
    for (const name of ['window', 'document', 'constructor', '__proto__', 'eval', 'Function', 'fetch', 'toString', 'process']) {
      expect(faultIn(`void setup() { ${name}(1); }\nvoid loop() {}`), name).toBeDefined()
      expect(faultIn(`void setup() { Serial.println(${name}); }\nvoid loop() {}`), name).toBeDefined()
      expect(faultIn(`void setup() { Serial.${name}(1); }\nvoid loop() {}`), name).toBeDefined()
      expect(faultIn(`void setup() { String s; s.${name}(1); }\nvoid loop() {}`), name).toBeDefined()
    }
  })
  it('an endless loop takes simulated time, and gives control back', () => {
    const m = new Micro(uno, 'void setup() { while (true) {} }\nvoid loop() {}')
    const began = performance.now()
    m.advance(0.5)
    expect(performance.now() - began).toBeLessThan(1000)
    expect(m.read().fault).toBeUndefined()
    m.advance(1000) // far more than one slice allows
    expect(performance.now() - began).toBeLessThan(2000)
  })
  it('text cannot grow without limit', () => { expect(crash('String s = "aaaaaaaaaaaaaaaa"; while (true) s = s + s;')).toContain('too long') })
  it('an empty loop() still lets time pass', () => { const m = new Micro(uno, 'void setup() {}\nvoid loop() {}'); m.advance(0.01); expect(m.micros).toBeGreaterThanOrEqual(10000) })
})

describe('the board', () => {
  const led = (set: Settings = { ohms: 220 }) => board({ UNO1: ['uno'], R1: ['resistor', set], LED1: ['led'] }, 'UNO1.d9 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2')
  const blink = 'void setup() { pinMode(9, OUTPUT); }\nvoid loop() { digitalWrite(9, HIGH); delay(500); digitalWrite(9, LOW); delay(500); }'
  it('blinks an LED at the right moments, with a realistic current', () => {
    const m = new Micro(led(), blink)
    m.advance(0.25); expect(m.read().parts.LED1.on).toBe(true)
    expect(m.read().parts.LED1.i).toBeCloseTo((5 - 1.98) / (220 + 25), 3)
    m.advance(0.5); expect(m.read().parts.LED1.on).toBe(false)
    m.advance(0.5); expect(m.read().parts.LED1.on).toBe(true)
    expect(m.read().wires['LED1.k~UNO1.gnd2']).toBeCloseTo(m.read().parts.LED1.i, 6)
  })
  it('warns when a pin gives too much', () => {
    const m = new Micro(led({ ohms: 10 }), blink); m.advance(0.1)
    expect(m.read().problems.some((p) => p.text.includes('Pin 9 carries'))).toBe(true)
  })
  it('PWM dims an LED in step with its duty cycle', () => {
    const at = (level: number) => { const m = new Micro(led(), `void setup() { analogWrite(9, ${level}); }\nvoid loop() { delay(10); }`); m.advance(0.05); return m.read().parts.LED1.i }
    expect(at(128) / at(255)).toBeCloseTo(128 / 255, 2); expect(at(0)).toBeCloseTo(0, 6)
  })
  const button = (extra: string[], items: Record<string, [string, Settings?]> = {}) => (pressed: boolean) => board({ UNO1: ['uno'], BTN1: ['button', { on: pressed }], ...items }, ...extra)
  it('reads a button with a pull-up, and shows why an open pin is unreliable', () => {
    const wired = button(['UNO1.d2 BTN1.a', 'BTN1.b UNO1.gnd'])
    const source = (mode: string) => `void setup() { pinMode(2, ${mode}); }\nvoid loop() { Serial.print(digitalRead(2)); delay(10); }`
    const m = new Micro(wired(false), source('INPUT_PULLUP'))
    m.advance(0.1); m.edit(wired(true)); m.advance(0.1)
    expect(m.read().serial).toMatch(/^1{9,11}0{9,11}$/)
    const open = new Micro(wired(false), source('INPUT')); open.advance(0.3)
    expect(new Set(open.read().serial)).toEqual(new Set(['0', '1']))
  })
  it('reads a potentiometer and a temperature sensor through its converter', () => {
    const pot = new Micro(board({ UNO1: ['uno'], POT1: ['pot', { at: 25 }] }, 'UNO1.5v POT1.b', 'POT1.a UNO1.gnd', 'POT1.w UNO1.a0'), 'void setup() { Serial.println(analogRead(A0)); }\nvoid loop() { delay(1000); }')
    pot.advance(0.1); expect(Math.abs(Number(pot.read().serial) - 256)).toBeLessThan(3)
    const tmp = (wires: string[]) => { const m = new Micro(board({ UNO1: ['uno'], TMP1: ['tmp36', { celsius: 30 }] }, ...wires), 'void setup() { float v = analogRead(A1) * 5.0 / 1024; Serial.println((v - 0.5) * 100); }\nvoid loop() { delay(1000); }'); m.advance(0.1); return m.read() }
    expect(Number(tmp(['TMP1.vcc UNO1.5v', 'TMP1.gnd UNO1.gnd', 'TMP1.out UNO1.a1']).serial)).toBeCloseTo(30, 0)
    expect(tmp(['TMP1.gnd UNO1.gnd', 'TMP1.out UNO1.a1']).problems.some((p) => p.at === 'TMP1')).toBe(true)
  })
  it('reads light through a divider, and motion as a level', () => {
    const light = (lux: number) => { const m = new Micro(board({ UNO1: ['uno'], LDR1: ['ldr', { lux }], R1: ['resistor', { ohms: 10000 }] }, 'UNO1.5v LDR1.a', 'LDR1.b UNO1.a0', 'LDR1.b R1.a', 'R1.b UNO1.gnd'), 'void setup() { Serial.println(analogRead(A0)); }\nvoid loop() { delay(1000); }'); m.advance(0.1); return Number(m.read().serial) }
    expect(light(10)).toBeCloseTo(512, -1); expect(light(1000)).toBeGreaterThan(900); expect(light(1)).toBeLessThan(200)
    const motion = new Micro(board({ UNO1: ['uno'], PIR1: ['pir', { motion: true }] }, 'PIR1.vcc UNO1.5v', 'PIR1.gnd UNO1.gnd', 'PIR1.out UNO1.d2'), 'void setup() { pinMode(2, INPUT); Serial.println(digitalRead(2)); }\nvoid loop() { delay(1000); }')
    motion.advance(0.1); expect(motion.read().serial).toBe('1\n')
  })
  it('turns a servo, drives a motor through a transistor, sounds a buzzer and writes to a display', () => {
    const servo = new Micro(board({ UNO1: ['uno'], SV1: ['servo'] }, 'SV1.sig UNO1.d9', 'SV1.vcc UNO1.5v', 'SV1.gnd UNO1.gnd'), '#include <Servo.h>\nServo arm;\nvoid setup() { arm.attach(9); arm.write(150); }\nvoid loop() { delay(10); }')
    servo.advance(0.05); expect(servo.read().servos.SV1).toBeGreaterThan(100); expect(servo.read().servos.SV1).toBeLessThan(150); servo.advance(0.5); expect(servo.read().servos.SV1).toBe(150)
    const motor = new Micro(board({ UNO1: ['uno'], M1: ['nmos'], MOT1: ['motor'], D1: ['diode'] }, 'UNO1.5v MOT1.a', 'MOT1.b M1.d', 'M1.s UNO1.gnd', 'M1.g UNO1.d9', 'D1.k MOT1.a', 'D1.a MOT1.b'), 'void setup() { digitalWrite(9, HIGH); pinMode(9, OUTPUT); digitalWrite(9, HIGH); }\nvoid loop() { delay(10); }')
    motor.advance(1); expect(motor.read().speeds.MOT1).toBeGreaterThan(4); expect(motor.read().problems).toEqual([])
    const buzz = new Micro(board({ UNO1: ['uno'], BZ1: ['buzzer'] }, 'BZ1.a UNO1.d8', 'BZ1.b UNO1.gnd'), 'void setup() { tone(8, 440); }\nvoid loop() { delay(10); }')
    buzz.advance(0.1); expect(buzz.read().buzzers.BZ1).toBe(440)
    const lcd = (sda: string) => { const m = new Micro(board({ UNO1: ['uno'], LCD1: ['lcd'] }, 'LCD1.vcc UNO1.5v', 'LCD1.gnd UNO1.gnd', `LCD1.sda UNO1.${sda}`, 'LCD1.scl UNO1.a5'), '#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() { lcd.init(); lcd.print("Temp"); lcd.setCursor(5, 1); lcd.print(21.5, 1); }\nvoid loop() { delay(10); }'); m.advance(0.1); return m.read() }
    expect(lcd('a4').screens.LCD1!.map((l) => l.trimEnd())).toEqual(['Temp', '     21.5']); expect(lcd('a3').problems.some((p) => p.text.includes('A4'))).toBe(true)
  })
  it('knows the limits of a 3.3 V board', () => {
    const m = new Micro(board({ ESP1: ['esp32'] }, 'ESP1.5v ESP1.g4'), 'void setup() { pinMode(4, INPUT); }\nvoid loop() { delay(10); }'); m.advance(0.1)
    expect(m.read().problems.some((p) => p.text.includes('5.0 V'))).toBe(true)
    const no = new Micro(board({ ESP1: ['esp32'] }), 'void setup() { pinMode(34, OUTPUT); }\nvoid loop() {}'); no.advance(0.1); expect(no.read().fault!.text).toContain('only read')
  })
  it('steps one line at a time, and shows variables', () => {
    const m = new Micro(uno, 'int n = 0;\nvoid setup() {\n  n = 4;\n  int k = 2;\n  n += k;\n}\nvoid loop() { delay(5); }')
    m.stepLine(); expect(m.read().line).toBe(3); m.stepLine(); expect(m.read().seen).toContainEqual({ name: 'n', type: 'int', value: 4 }); m.stepLine(); expect(m.read().line).toBe(5); m.stepLine(); expect(m.read().seen[0].value).toBe(6)
  })
  it('is quick enough to run live', () => {
    const m = new Micro(led(), 'void setup() { pinMode(9, OUTPUT); }\nvoid loop() { digitalWrite(9, HIGH); digitalWrite(9, LOW); }')
    const began = performance.now(); for (let n = 0; n < 60; n++) m.advance(1 / 60)
    expect(performance.now() - began).toBeLessThan(900)
  })
})
