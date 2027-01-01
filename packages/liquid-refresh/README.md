# @ioi/liquid-refresh

A native refresh control with optional protection against duplicate refresh requests.

```sh
bun add ./ioi-liquid-refresh-0.1.0.tgz
```

```tsx
import { LiquidRefresh, useLiquidRefresh } from '@ioi/liquid-refresh'

const refresh = useLiquidRefresh(loadItems, showError)
return <ScrollView refreshControl={<LiquidRefresh {...refresh} />} />
```

Import ScrollView from React Native. Supply an async loadItems and an error handler. You can also pass refreshing and onRefresh directly. Uses the platform spinner.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
