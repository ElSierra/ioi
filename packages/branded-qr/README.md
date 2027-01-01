# @ioi/branded-qr

Rounded SVG QR codes with UTF-8 support and optional center artwork.

```sh
bun add ./ioi-branded-qr-0.1.0.tgz
bunx expo install react-native-svg --bun
```

```tsx
import { BrandedQr } from '@ioi/branded-qr'

<BrandedQr value="https://example.org" size={260} label="Open website" logo={<Logo />} />
```

Use three- or six-digit hex colors with high contrast. Size your logo to fill its container. Test scanning on real devices before distribution.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
