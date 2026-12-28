import type { Configs, LabRoomId } from './types'
import { board } from './write'

/** What lies on the open bench of each laboratory: something small that already works. */
export const benches: Record<LabRoomId, Configs[keyof Configs]> = {
  electronics: { board: board({ BAT1: ['battery', 40, 120], SW1: ['switch', 120, 60], R1: ['resistor', 240, 60, { ohms: 470 }], LED1: ['led', 380, 120, { colour: 'blue' }, 1] }, 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n') },
  'circuit-design': { board: board({}) },
  'digital-logic': { board: board({ IN1: ['in', 40, 60], IN2: ['in', 40, 140], XOR1: ['xor', 180, 80], OUT1: ['out', 340, 90] }, 'IN1.y XOR1.a', 'IN2.y XOR1.b', 'XOR1.y OUT1.a') },
  'computer-architecture': { code: '; Counts from 5 down to 1.\n        MOV  R0, #5\nagain:  OUT  R0\n        SUB  R0, #1\n        JNZ  again\n        HALT\n' },
  assembly: { code: '# Adds two numbers and prints the result.\n        li   a0, 40\n        addi a0, a0, 2\n        li   a7, 1        # call 1: print a number\n        ecall\n\n        li   a0, 0\n        li   a7, 93       # call 93: the end\n        ecall\n' },
  microcontroller: { board: board({ UNO1: ['uno', 60, 40], R1: ['resistor', 340, 80, { ohms: 220 }], LED1: ['led', 480, 120, { colour: 'green' }, 1] }, 'UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2'), code: 'void setup() {\n  pinMode(13, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  Serial.println("on");\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}\n' },
  networking: { board: board({ PC1: ['pc', 40, 40, { ip: '192.168.1.10' }], PC2: ['pc', 220, 40, { ip: '192.168.1.20' }], SW1: ['switch', 100, 200] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p3'), action: { do: 'ping', from: 'PC1', to: 'PC2' } },
  internet: { scene: 'http', set: {} },
  wireless: { scene: 'waves', set: {} },
  iot: { board: board({ TEMP1: ['thermometer', 20, 80], DEV1: ['device', 190, 80], RAD1: ['radio', 360, 80], HUB1: ['gateway', 530, 80, { broker: true }], APP1: ['app', 700, 80] }, 'TEMP1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r APP1.l') },
  robotics: { code: 'void setup() {\n}\n\nvoid loop() {\n  if (robot.distance() < 25) {\n    robot.drive(-90, 90);   // turn left on the spot\n    delay(400);\n  } else {\n    robot.drive(130, 130);\n  }\n  delay(20);\n}\n', world: 'boxes', balance: 100, knobs: {} },
  'hardware-security': { scene: 'boot', set: {} },
  defence: { scene: 'hashes', set: {} },
  'memory-scheduling': { scene: 'walk', set: {} },
}
