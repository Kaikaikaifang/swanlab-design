---
title: tooltip 与窄容器
summary: Recharts tooltip 使用独立 HUD 前景与等宽数值，位置限制在图表内；296px 窄卡与右边缘悬停也不能把浮层裁掉或推出页面。
order: 3
---

tooltip 是浮在图表上的 HUD，不是把鼠标附近的内容随手塞进去。它必须同时满足三件事：文字与深底可读、数值对应正确 step、浮层不越过图表容器。默认 SVG 不实现一套平行 tooltip，交互只在显式 Recharts 渲染器上发生。

```example
charts/narrow-tooltip
```

上面的容器只有 296px。把指针移到最右侧 step，浮层仍固定在图表内部，而不是被 `overflow: hidden` 截断或超出右边界。

## 位置契约

| 规则 | 当前实现 |
|---|---|
| 固定位置 | 图表左上角内偏移 `(8, 8)`，不随指针冲出图表 |
| 逃逸边界 | `allowEscapeViewBox={{ x: false, y: false }}` |
| 容器 | Recharts 响应式包装，窄卡先获得真实宽度再计算活动点 |
| 长名称 | 内容最大宽 `calc(100% - 16px)`，正常换行 + `overflow-wrap: break-word`，为两侧 8px 内偏移留位 |
| 数值 | `formatMetricValue(value, 3)`，等宽字体；非有限值不进入路径 |
| 同步 | 精确 step 显示原值；缺点时明确标注最近 step，不拿邻值冒充 |

固定位置意味着长实验名与长指标键也需要自然换行或由布局约束；不能为了塞下更多字再允许浮层逃逸。窄屏浏览器用例会在 Recharts 完成重测量后检查浮层左右边界与容器的关系，而不是只看一张截图。

## HUD 颜色与文字

底色是 `--sl-chart-tooltip-bg`，文字是独立的 `--sl-chart-tooltip-text`；两者在所有模式下都组成深底浅字。不要使用 `--sl-text-inverse`：它在 dark 模式是深墨，曾让真实 Toast / tooltip 出现 1:1。Toast 还验证了次级说明文字的 70% 混合层级，规则见[主题 · HUD](/foundations/themes#hudtoast-的前景)。

## 键盘与触达

`accessibilityLayer` 让键盘移动活动点，跨图同步回调也会记录键盘产生的 step。鼠标离开清空同步；空图或无法读取 step 时隐藏 tooltip。不要把关键错误摘要或唯一操作只藏在 tooltip 里，触屏与没有 hover 的流程仍需要正文入口。

```do
**让 tooltip 留在图表内**：固定 `(8,8)`、禁止 x/y 逃逸，等宽数值与独立 HUD token；窄卡实测右边缘。
```

```dont
**用 inverse 文字色、按数组下标显示另一张图的值，或允许浮层越过窄卡后再被裁掉。**
```

相关：[跨图同步](/charts/sync)、[LineChart · Recharts](/components/line-chart-recharts)、[主题](/foundations/themes)、[验证与测试](/about/testing)。
