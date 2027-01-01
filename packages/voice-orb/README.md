# @ioi/voice-orb

A two-layer Skia shader with a slot for your own mark.

```sh
bun add ./ioi-voice-orb-0.1.0.tgz
bunx expo install @shopify/react-native-skia react-native-reanimated react-native-worklets --bun
```

```tsx
import { VoiceOrb } from '@ioi/voice-orb'

<VoiceOrb size={144} active={listening} amplitude={level} />
```

Supply normalized amplitude from 0 to 1. Configure Reanimated 4 and Worklets in the host app. Leave room for the glow, which spans 1.7 times the size. The component uses no microphone permission.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
