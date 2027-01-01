# @ioi/progressive-blur

A masked gradient fades a native blur at the top or bottom of a view.

```sh
bun add ./ioi-progressive-blur-0.1.0.tgz
bunx expo install expo-blur expo-linear-gradient @react-native-masked-view/masked-view --bun
```

```tsx
import { BlurTarget, ProgressiveBlur } from '@ioi/progressive-blur'

const target = useRef<View>(null)
return <View>
  <BlurTarget ref={target}><Content /></BlurTarget>
  <ProgressiveBlur blurTarget={target} edge="top" height={96}
    style={{ position: "absolute", top: 0, left: 0, right: 0 }} />
</View>
```

Import useRef from React and View from React Native. Render the target first and pass its ref on Android. The mask varies opacity over a fixed blur intensity. Use edge="all" for uniform blur.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
