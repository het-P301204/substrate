import type { SecurityFeature } from '../types'

type Change = Partial<SecurityFeature>
const guard = (base: SecurityFeature) => (change: Change = {}): SecurityFeature => ({ ...base, ...change })

/** Protections that many devices share, explained once. A device can change any part to say what is special about it.
 *  Everything here is about how to defend. */
export const guards = {
  secureBoot: guard({
    name: 'Secure boot', topic: 'secure-boot',
    risk: 'Someone replaces the software, and the device starts it without noticing.',
    defence: 'The first code is fixed in the chip. It checks the signature of the next stage before running it, and so on up to the system.',
    technical: 'A public key, or its hash, is burned into one-time memory. Each stage verifies the next before handing over, which makes a chain of trust.',
  }),
  updates: guard({
    name: 'Signed updates', topic: 'ota-updates',
    risk: 'A known hole stays open, or a false update gets installed.',
    defence: 'Updates carry the maker’s signature, and the device refuses anything else. Many keep the old version, in case the new one fails to start.',
    technical: 'The image is verified before it is written and again at boot. A version counter stops an attacker from going back to an older, vulnerable release.',
  }),
  storage: guard({
    name: 'Encrypted storage', topic: 'encryption-hardware',
    risk: 'Someone takes the device, or its memory chip, and reads what is inside.',
    defence: 'Everything is stored scrambled. The key is tied to this one chip, so a copy of the memory is useless elsewhere.',
    technical: 'AES hardware sits between memory and storage. The key is derived from a secret in the chip, and on personal devices also from the passcode.',
  }),
  identity: guard({
    name: 'An identity of its own', topic: 'device-identity',
    risk: 'A stranger’s computer pretends to be your device, or to be the service it talks to.',
    defence: 'Each device leaves the factory with its own key. Both ends prove who they are before anything is said.',
    technical: 'A private key in protected storage, with a certificate signed by the maker. Mutual authentication happens inside the TLS handshake.',
  }),
  transport: guard({
    name: 'Encrypted connections', topic: 'secure-communication',
    risk: 'Someone on the same network reads or changes the messages.',
    defence: 'Everything that leaves the device goes through an encrypted channel, and the server’s certificate is checked.',
    technical: '[[tls|TLS]] 1.2 or 1.3 with certificate validation. Skipping that validation is one of the most common faults in cheap devices.',
  }),
  wireless: guard({
    name: 'Protected radio link', topic: 'wireless-security',
    risk: 'Radio passes through walls, so anybody nearby can receive it.',
    defence: 'Frames are encrypted with keys that only the two ends know. Without them, a listener hears noise.',
    technical: 'WPA2 or WPA3 on Wi-Fi, and AES-CCM on Bluetooth Low Energy and Thread. Joining is the delicate moment, since that is when the keys are agreed.',
  }),
  password: guard({
    name: 'No shared password', topic: 'iot-security',
    risk: 'Thousands of devices ship with the same password, and it is printed in a manual online.',
    defence: 'A password that differs for each device, or none until you choose one. Change it if the maker did not.',
    technical: 'Unique passwords, or passwords set by the user, are the first provision of the European baseline standard ETSI EN 303 645.',
  }),
  debug: guard({
    name: 'Closed service ports', topic: 'jtag-swd',
    risk: 'With the case open, test points on the board may give full access.',
    defence: 'The maker switches those ports off before the device leaves the factory, or locks them with a key.',
    technical: 'JTAG and SWD are disabled by one-time fuses, and serial consoles are removed or need a login. Firmware should never hold a secret that works on other units.',
  }),
  privacy: guard({
    name: 'Privacy', topic: 'iot-security',
    risk: 'The device knows more about you than it needs to, and passes it on.',
    defence: 'Good designs collect little, process it on the device, and let you see and delete the rest.',
  }),
  permissions: guard({
    name: 'App permissions', topic: 'user-kernel-space',
    risk: 'One dishonest app reads your messages, or follows where you go.',
    defence: 'Each app runs in a box of its own, and has to ask before it may use the camera, microphone or location.',
    technical: 'Sandboxing by separate user identities, enforced by the kernel. Requests pass through system services that check what was granted.',
  }),
  separate: guard({
    name: 'A network of its own', topic: 'vlans',
    risk: 'A weak device becomes a stepping stone to your laptop.',
    defence: 'Put such devices on a guest network. Most routers then keep them away from your computers. Casting from your phone may stop working.',
    technical: 'A separate network name mapped to its own VLAN, with firewall rules between the two.',
  }),
}
