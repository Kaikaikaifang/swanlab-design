---
title: 跨图同步
summary: 同一 syncId 的 Recharts 折线图按训练 step 对齐 tooltip，而不是复制行号；目标缺点时明确说出实际显示的最近 step，不冒充有数据。
order: 2
---

一个实验分区里的 loss、accuracy 往往记录在不同 step 上。同步悬停要做的是告诉读者「此刻我在比较哪个训练 step」，而不是把另一张图的第 n 行硬搬过来。`LineChart renderer="recharts"` 使用产品级 `syncId`：同 id 共享请求的 step，每张图仍从自己的采样行里找值。

```example
charts/step-sync
```

先试 **loss step 4**：两张图都有这个 step，tooltip 显示同一个 step 和各自的值。再试 **loss step 3**：accuracy 没有 step 3，它会显示最近 step 2 的值，同时把标签写成「step 3 · 无数据点（最近 step 2）」。

## 同步的是 step，不是行号

Recharts 默认同步行索引；两张图采样点不同，行 4 可能分别是 step 4 和 step 100。设计系统在 `syncId` 下改用训练 step：

| 目标图的情况 | 显示 |
|---|---|
| 自己有这个 step | 显示该 step 的原始测量值；两张图的标签一致 |
| 没有请求的 step，但有邻近采样点 | 显示最近点；标签同时写出请求 step 与实际最近 step，距离相同时取较早 step |
| 无法读取 step，或图为空 | 隐藏 tooltip，不拿上一张图的值填空 |
| 鼠标离开 | 清空本组请求 step，各图 tooltip 退出同步 |

值从不插值。最近点是为了保留可读的邻域上下文，不是声称目标 step 真的有那次测量。

## 一个分区，一个稳定 id

```tsx
const syncId = `experiment-${experimentId}-metrics`

<LineChart renderer="recharts" syncId={syncId} series={loss} />
<LineChart renderer="recharts" syncId={syncId} series={accuracy} />
```

- id 的边界是「应该一起读的一组图」，通常是同一实验的指标分区；另一个实验或另一块独立分区使用另一个 id。
- 只在 Recharts 渲染器上生效；默认 SVG 没有 tooltip，也不为了同步额外加载图表库。
- 示例源码用 React `useId` 隔离 Page / Light / Dark / Both 的多个演示实例；产品里应使用上面的稳定领域 id，不要每次渲染或刷新都生成随机 id。
- 最后一个监听者卸载后会回收同步组；动态 id 切换 / 重复挂载不会读到旧 step，最后卸载后的迟到回调也不会重新建组。产品仍应使用稳定领域 id 来表达「哪些图属于同一组」，而不是随机生成新组。

## 与采样各管一层

[共同采样坐标](/charts/sampling)发生在**一张图内**：多系列共享 step 集，完整曲线不碎、真实缺口仍断。跨图同步发生在**一组图之间**：每张图先得到自己的采样行，再按请求 step 找精确点或最近点。两层都不改原始测量，也不把 `null` 连成假数据。

```do
**给同一实验的一组 Recharts 图一个稳定 `syncId`**，让每张子图保留自己的 step 和值；缺测时保留最近 step 的文字说明。
```

```dont
**按数组下标对齐两张图，或把最近点的值直接标成目标 step。** 采样后行号不等于训练 step，缺测必须说出来。
```

## 无障碍与验证

Recharts 的 `accessibilityLayer` 让键盘也能移动活动点；同步回调同样记录请求的 step，因此不是只有鼠标路径才正确。tooltip 的文字与底色使用独立 HUD token，窄容器边界见[tooltip 与窄容器](/charts/tooltip)。实现的行为验收覆盖「精确 step 的值不串行」与「缺 step 的最近点说明」。

相关：[采样](/charts/sampling)、[LineChart](/components/line-chart)、[LineChart · Recharts 渲染器](/components/line-chart-recharts)、[验证与测试](/about/testing)。
