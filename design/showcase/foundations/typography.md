---
title: 字体
summary: Space Grotesk 是人说的，Space Mono 是机器写的：步骤、ID、指标值用等宽；字号从 10 到 36 共十档，行高四档，不临时造字号。
order: 2
---

两套字体，各管一件事。Space Grotesk 承载界面里的所有文字——标题、按钮、表格、说明；Space Mono 承载机器写的值——step、实验 ID、指标名、时间戳、数值。这个分工与 raft-design 相同， raft-ui 的 `fonts.css` 也用同一对字体，所以产品里两套系统的文字看起来是一家人。中文字体不在 token 里指定，由系统回退（PingFang / 思源黑体）。

```tokens
font
```

## 原则

- **等宽只给机器写的值。** 一段文字只要会被复制、比较或对齐成列，就用 `--sl-font-mono`；说明、标题、按钮文字永远不用等宽。
- **字号从 token 取。** `--sl-text-2xs`（10px）到 `--sl-text-5xl`（36px）共十档，页面不出现 token 之外的字号；行高四档 `tight / snug / normal / relaxed`。
- **字重四档。** 正文 400，控件与表头 500，小标题 600，大标题 700；没有更细的区分。
- **句首大写、不加装饰。** 中文按中文标点与中英文之间留一个空格；数字与英文单位之间不留空格。

```tokens
text
```

（前四行是文字颜色，其余是字号。）

```tokens
weight
```

```tokens
leading
```

```tokens
tracking
```

## 怎么用

| 位置 | 字体 | 字号 | 字重 |
|---|---|---|---|
| 页面标题 | sans | `--sl-text-2xl` | semibold |
| 分区标题（Section、ChartPanel） | sans | `--sl-text-sm` | semibold |
| 正文、表格单元 | sans | `--sl-text-sm` | normal |
| 次要说明 | sans | `--sl-text-xs` | normal，`--sl-text-muted` |
| 指标名、step、实验 ID、数值 | mono | `--sl-text-xs` / `-sm` | normal |
| 按钮、分页、状态徽标 | sans | `--sl-text-sm`（sm 控件与徽标 `--sl-text-xs`） | medium |

```do
**指标名和数值用等宽**：`train/loss`、`step 1499`、`0.0812`——它们要被纵向比较，字宽必须一致。
```

```dont
**用等宽字体写整段说明，或为了「显得技术」把界面文字换成等宽。** 等宽是给值的，不是给话的。
```

相关：[间距](/foundations/spacing)、[图表 · tooltip 与窄容器](/charts/tooltip)（tooltip 用等宽）。
