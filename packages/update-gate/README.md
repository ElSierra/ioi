# @ioi/update-gate

Show a required or optional update prompt based on build numbers.

```sh
bun add ./ioi-update-gate-0.1.0.tgz
```

```tsx
import { UpdateGate } from '@ioi/update-gate'

<UpdateGate current={12} minimum={10} latest={14} onUpdate={openStore}>
  <App />
</UpdateGate>
```

Supply nonnegative integer builds and a store callback. Below minimum, the user must update. Between minimum and latest, Later dismisses the prompt for this build until unmount. Use updateStatus for a custom screen.
