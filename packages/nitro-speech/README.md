# @ioi/nitro-speech

Record microphone audio to a temporary M4A file.

```sh
bun add ./ioi-nitro-speech-0.1.0.tgz
bun add react-native-nitro-modules@0.37.2
```

```tsx
import { start, stop, cancel } from '@ioi/nitro-speech'

await start()
// When the user finishes
const fileUri = await stop()
```

Set NSMicrophoneUsageDescription on iOS. Request microphone access before starting, including Android RECORD_AUDIO at runtime. Call cancel() to discard an active recording. Move or delete the returned file when finished. Transcription is outside this package.

Use React 19, React Native 0.83–0.88 with the New Architecture and a native development build. Run pod install for iOS (17+), then rebuild. Expo Go cannot load this module.
