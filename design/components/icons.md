# Icon Baseline

Use **Lucide** for product UI icons. Unicode characters such as `＋`, `⤢`, `⋯`, emoji and text approximations are placeholders, not a shipping icon system.

## Rules

- Use the Lucide icon whose established meaning matches the action (`Plus`, `Maximize2`, `MoreHorizontal`, `ChevronDown`, etc.). Do not repurpose an icon because its shape is merely close.
- Icons inherit **`currentColor`**; do not hardcode a brand color. State color comes from the same semantic token as the accompanying text or control.
- Default sizes: 16px inline/control icons, 20px primary/header icons. Use `strokeWidth={2}` unless the component specification says otherwise.
- Text + icon buttons take their accessible name from the visible text. The icon itself is decorative: `aria-hidden="true"` and not focusable.
- Icon-only buttons require an explicit action-specific `aria-label` (for example `放大：loss`), not just the icon name.
- Keep SVGs out of the tab order. The native button/link owns focus, keyboard behavior and the hit area.
- Do not put accessible meaning only in shape or color. Status text or an accessible label must carry the same meaning.

```tsx
import { Plus } from 'lucide-react'

<button type="button" onClick={onAdd}>
  <Plus aria-hidden="true" size={16} strokeWidth={2} />
  添加
</button>
```

For an icon-only action:

```tsx
<button type="button" aria-label={`放大：${metricKey}`} onClick={onExpand}>
  <Maximize2 aria-hidden="true" size={16} strokeWidth={2} />
</button>
```

## Platform boundary

Web uses `lucide-react`. Mobile should use the equivalent vector-icon implementation and the same semantic names/currentColor rules; do not copy SVG path data or introduce a second hand-maintained icon catalog. Platform-specific sizing and hit-area code may differ, but meaning and accessibility labels stay aligned.
