---
title: 关于
summary: 决策记录、验证矩阵与最近变更的入口；数字来自脚本，未完成的设备与真实服务验收单独标明。
order: -1
---

这里回答「为什么这样决定、现在验证到哪一步、最近改了什么」。文档站里的数量、对比度与测试计数由 `scripts/showcase-metrics.mjs` 生成，CI 用 `--check` 拒绝过期数字。

```metrics
```

## 决策记录

- [ADR 0001 · 图表系列不做 Boring 专属深色覆盖](/about/0001-chart-series-no-dark-override)：系列色属于数据身份，保留默认 dark 变体；中性化产品 chrome 不等于重涂数据。

## 验证与测试

[验证与测试](/about/testing) 汇总 token / RN / 对比度、组件与浏览器行为、真实 portal、图表性能与跨端证据。它区分自动检查、人工预览与尚未完成的真实服务 / 设备验收，不能用 mock 代替生产结论。

## 最近变更

变更来源是手维护的 `design/showcase/changelog.md`，每条链到对应 PR；不是把 git log 直接当用户可读说明。

```changelog
```
