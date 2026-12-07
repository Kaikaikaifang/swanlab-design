---
title: ResizableOverlay
summary: 给图表卡或浮层一个东南角拖拽改尺寸的能力：预览时即时变化，mouseup 才提交；支持最小 / 最大边界与 snapGrid，当前仅鼠标交互。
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

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `width` / `height` | `number` | — | **初始尺寸**；不是每次渲染都覆盖内部状态的受控值 |
| `minWidth` / `minHeight` | `number` | `100 / 80` | 最小提交尺寸 |
| `maxWidth` / `maxHeight` | `number` | `Infinity` | 最大提交尺寸，调用方应同时考虑容器上限 |
| `snapGrid` | `number` | `1` | 拖拽值先按 px 网格取整，再 clamp |
| `onResize` | `(width, height) => void` | — | 只在正常 mouseup 提交一次；拖拽被卸载或新的按下取消时不提交 |
| `children` | `ReactNode` | — | 被调整尺寸的内容 |

## 一次拖拽的状态

1. mouse down 记录指针与当前 committed 尺寸；window 监听 move / up。
2. move 只更新 preview，不调用 `onResize`，因此拖动时图表可以重排而持久化不会高频写入。
3. up 重新计算最后一次位置，先 snap 后 clamp，提交 committed 与 `onResize`，再移除 window 监听。
4. 外部若要强制新尺寸，应提供明确的重置 / key 契约，不要误以为改 `width` prop 就会覆盖 committed 状态。
5. 拖拽进行中组件被卸载（卡片关闭、路由切换）时，这次拖动取消：window 监听随组件移除，之后不再预览、不提交，也不调用旧的 `onResize`。一次拖拽中再次按下同样先取消上一次：旧预览一并清掉，卡片先回到已提交尺寸，一次松开只提交一次。

## 产品里的尺寸记忆

组件本身不读写存储。swanlab-web 的 `useCardSize` 按「实验、指标 key、视图」与回退尺寸生成作用域，提交后写 localStorage；存储键带布局版本，布局模型变化时旧尺寸作废。不要把所有卡片共用一个 `width/height`。

## 当前交互限制

- **只实现鼠标**：handle 是 `aria-hidden` 的装饰元素，没有键盘尺寸调整、触屏拖拽或读屏等价操作；20px 手柄也不满足 44px 触屏目标。
- 手机与键盘流程必须提供固定尺寸预设、按钮调整或隐藏该能力，不能把 mouse-only 手柄当成全端完成态。这些硬化不在本页伪装完成。
- 拖拽能力不应破坏页面横向边界；调用方要给最大宽度与容器滚动 / 收敛规则。

```do
**只在桌面有明确收益时提供拖拽**：设置边界与 snap，在 mouseup 后按卡片作用域保存尺寸。
```

```dont
**把 width 当受控 prop、拖动时高频写存储，或声称键盘与触屏已支持。**
```

相关：[ChartPanel](/components/chart-panel)、[Section](/components/section)、[模式 · 实验详情](/patterns/experiment-detail)、[模式 · 窄屏](/patterns/narrow)。
