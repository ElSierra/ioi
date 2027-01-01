# @ioi/pulse-loader

An animated ring with a static reduced-motion state.

```sh
bun add ./ioi-pulse-loader-0.1.0.tgz
```

```tsx
import { PulseLoader } from '@ioi/pulse-loader'

<PulseLoader size={56} duration={950} label="Loading orders" />
```

Duration is in milliseconds. Set color for the dots and accent for the expanding ring.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
