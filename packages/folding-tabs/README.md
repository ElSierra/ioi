# @ioi/folding-tabs

A controlled tab selection with a folding pill and an accessible expand button.

```sh
bun add ./ioi-folding-tabs-0.1.0.tgz
```

```tsx
import { FoldingTabs } from '@ioi/folding-tabs'

<FoldingTabs selected={route} onSelect={setRoute}
  tabs={[{ key: "home", label: "Home" }, { key: "inbox", label: "Inbox", badge: "3" }]} />
```

Supply a tab icon as a function of its selected state. Pass collapsed and onCollapsedChange together to control folding externally.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
