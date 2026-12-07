---
title: ResizableOverlay
summary: 给图表卡或浮层一个东南角拖拽改尺寸的能力：预览时即时变化，mouseup 才提交；支持最小 / 最大边界与 snapGrid。拖动只支持鼠标，所以每个覆盖层都要配一个无需拖动的尺寸入口。
order: 11
status: adopted
category: layout
related: [chart-panel, section]
import: import { ResizableOverlay } from "@swanlab/ui";
---

ResizableOverlay 包住一个已知尺寸的区块，在拖拽期间显示 preview，松开时才把结果提交给调用方。它不负责布局分配、尺寸持久化或键盘操作；这些必须由产品明确补上。

```example
resizable-overlay/basic
```

拖拽右下角：尺寸按 20px 网格对齐，限制在 240×160 到 520×360 之间，松开后读数才更新。

## 不用拖动也能改尺寸

拖动需要按住指针；键盘用户和难以按住拖动的人要有另一条路（[WCAG 2.2 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)）。**每个 ResizableOverlay 都必须配一个无需拖动的入口**。`@swanlab/ui` 不依赖 raft-ui，所以入口和表单由调用方用 raft-ui 组合，组件只保证规则一致：

- **入口可发现**：常驻可见的按钮，或至少在 `:focus-within` 时可见；不能只在 hover 时出现，普通触屏上也要看得到。名称说清目的（「设置尺寸…」），由 `DialogTrigger` 带上 `aria-haspopup="dialog"`。
- **表单**：宽度、高度各一个字段（number，`step = snapGrid`，`min / max` 就是边界），打开时预填当前尺寸。表单 `noValidate`：不在网格上的值（337）交给组件按同一规则吸附成 340，不被原生 `stepMismatch` 先拦下。
- **提交与取消**：Enter 或「应用」调用句柄的 `resize(width, height)`，吸附与边界和拖动完全相同，`onResize` 恰好一次；Esc 或「取消」保留原值。关闭后焦点回到入口（Base UI Dialog 的 `finalFocus`）。
- **句柄**（`ref`）：`getSize()` 已提交尺寸；`fit(w, h)` 这些值会变成的尺寸（纯函数，改不了任何东西）；`resize(w, h)` 提交，进行中的拖动先取消。导出的 `fitResizableSize` 就是这同一份规则。

```example
resizable-overlay/keyboard
```

用键盘走一遍：Tab 到「设置尺寸…」按 Enter，焦点落在「宽度」；输入 337、Tab、输入 251、Enter——卡片变成 340 × 260，读数更新，焦点回到按钮。再打开、改完按 Esc，尺寸不变。

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `width` / `height` | `number` | — | **初始尺寸**；不是每次渲染都覆盖内部状态的受控值 |
| `minWidth` / `minHeight` | `number` | `100 / 80` | 最小提交尺寸 |
| `maxWidth` / `maxHeight` | `number` | `Infinity` | 最大提交尺寸，调用方应同时考虑容器上限 |
| `snapGrid` | `number` | `1` | 拖拽值先按 px 网格取整，再 clamp |
| `onResize` | `(width, height) => void` | — | 只在正常 mouseup 提交一次；拖拽被卸载或新的按下取消时不提交 |
| `children` | `ReactNode` | — | 被调整尺寸的内容 |

## 卡片比槽位宽时

窄屏上卡槽可能比用户保存的尺寸窄。**用 CSS 收敛显示，不要用 `maxWidth` 属性**：给覆盖层根元素加 `max-width: 100%`（下面的 `className="max-w-full"`）只限制画出来的宽度，`onResize` 仍收到用户想要的尺寸；`maxWidth` 会在回调之前把值截断。保存值保留用户的设定，`getSize()` 返回的也是它；而每一次新拖动都从用户看得到的卡边起算——342px 的槽里，右拖 24 得到 368（8px 网格），再从仍在 342 的卡边左拖 16 得到 328，不会从 368 起跳。

```example
resizable-overlay/constrained
```

## 一次拖拽的状态

1. mouse down 记录指针与**当前画出来的**尺寸（根节点的 `offsetWidth` / `offsetHeight`，没有布局时才退回 committed 尺寸）；window 监听 move / up。
2. move 只更新 preview，不调用 `onResize`，因此拖动时图表可以重排而持久化不会高频写入。
3. up 重新计算最后一次位置，先 snap 后 clamp，提交 committed 与 `onResize`，再移除 window 监听。
4. 外部若要强制新尺寸，应提供明确的重置 / key 契约，不要误以为改 `width` prop 就会覆盖 committed 状态。
5. 拖拽进行中组件被卸载（卡片关闭、路由切换）时，这次拖动取消：window 监听随组件移除，之后不再预览、不提交，也不调用旧的 `onResize`。一次拖拽中再次按下同样先取消上一次：旧预览一并清掉，卡片先回到已提交尺寸，一次松开只提交一次。

## 产品里的尺寸记忆

组件本身不读写存储。swanlab-web 的 `useCardSize` 按「实验、指标 key、视图」与回退尺寸生成作用域，提交后写 localStorage；存储键带布局版本，布局模型变化时旧尺寸作废。不要把所有卡片共用一个 `width/height`。

## 当前交互限制

- **拖动手柄只支持鼠标**：handle 是 `aria-hidden` 的装饰元素，没有键盘尺寸调整、触屏拖拽或读屏等价操作；20px 手柄也不满足 44px 触屏目标。上面的「设置尺寸」入口因此是必需的替代，不是可选装饰。
- 手机与键盘流程走上面的尺寸入口；产品里的真实图表卡要各自接入并在真实页面验证（包括用尺寸做 key 导致重挂载时的焦点去向），不能把 mouse-only 手柄当成全端完成态。
- 拖拽能力不应破坏页面横向边界；调用方要给最大宽度与容器滚动 / 收敛规则。

```do
**只在桌面有明确收益时提供拖拽**：设置边界与 snap，在 mouseup 后按卡片作用域保存尺寸。
```

```dont
**把 width 当受控 prop、拖动时高频写存储，只给一个拖动手柄就算完成尺寸调整，或声称手柄本身支持键盘与触屏。**
```

相关：[ChartPanel](/components/chart-panel)、[Section](/components/section)、[模式 · 实验详情](/patterns/experiment-detail)、[模式 · 窄屏](/patterns/narrow)。
