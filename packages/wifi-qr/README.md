# @ioi/wifi-qr

Encode and parse Wi-Fi QR payloads in TypeScript.

```sh
bun add ./ioi-wifi-qr-0.1.0.tgz
```

```tsx
import { wifiQrText, parseWifiQr } from '@ioi/wifi-qr'

const text = wifiQrText({ ssid: "Studio", password: passphrase })
const network = parseWifiQr(text)
```

Pass text to any QR renderer. The payload contains the password in plain text. Omit password for an open network. Parsing throws on unsupported security types or malformed fields. No native dependencies.
