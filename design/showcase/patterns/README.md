---
title: 模式
summary: 把 token、组件与数据契约组合成可验收的产品流程；模式页不再造一套组件，也不复制 legacy Cloud 页面。
order: -1
---

组件回答「这一块是什么」，模式回答「这些块在同一个产品状态机里怎样协作」。每个模式都明确数据边界、URL / 请求身份、加载与失败、返回恢复和窄屏行为。

## 三个入口

| 模式 | 重点 |
|---|---|
| [实验列表](/patterns/experiment-list) | 有界分页、搜索与页码 URL、名称导航、五种状态、latest-request-wins |
| [实验详情](/patterns/experiment-detail) | URL 页签、请求 key、分区同步、指标目录、卡片尺寸记忆 |
| [窄屏](/patterns/narrow) | 390px 全状态、两行实验行、44px 分页目标、真实视口验收 |

## 组合规则

- **先找原语，再写页面**：状态用 StatusBadge，分页用 PaginationBar，分区用 Section，空态与骨架各有语义。
- **数据契约先于视觉**：分页行、分页组、全量 + 截断不是可互换的展示选择；没有「一次拉全量」的默认捷径。
- **状态机先于截图**：加载、空数据、搜索无结果、请求失败不能互相代替；真实接口验证不能用 mock 冒充。
- **跨端分别验收**：Web 的 URL、Desktop 的真实 Tauri 窗口、Mobile 的真实设备各有证据，不用一张 Web 截图代表三端。

```do
**把产品差异写在模式里，把可复用行为沉到组件与 token。** 页面是组合，不是第二套设计系统。
```

```dont
**为了像旧 Cloud 而在页面里复制一套颜色、组件和交互。** 这是明确的反目标。
```

相关：[原则 · 边界](/principles/boundaries)、[数据规模](/principles/data-scale)、[跨端](/cross-platform)。
