# Data Scale — Design Constraints

> **Authority**: Phase 0a product experience architecture (SwanArchitect, confirmed 2026-11-27).
> Phase 0c scenario validation will verify these constraints against real user tasks.

---

## Overview

SwanLab's data scale is a product characteristic, not an edge case. A single project can hold thousands of experiments; a single experiment can record tens of thousands of data points. Every list-type interface must be designed against this reality from the start.

Key scale facts:

| Object | Realistic volume |
|--------|-----------------|
| Experiments per project | Hundreds to thousands |
| Metrics per experiment | Tens to hundreds of keys |
| Data points per metric | Thousands to tens of thousands |
| Score rows per eval | Up to 20,000 (current hard cap) |
| Checkpoints per experiment | Tens to hundreds |

---

## Design Principles

These five principles apply to every list-type surface in SwanLab. They are not page-specific workarounds; they are invariants of the design system.

### 1. No full-load assumption

No list interface may assume the full dataset fits in a single response. Any component that renders a list must be designed to work with a partial window of data. "Load all" entry points are prohibited unless the interface's backing API has an explicit, documented upper bound that is perceptibly small (e.g. ≤ 100 rows).

### 2. Pagination as default, not exception

Pagination (offset or cursor) is the default contract for all list interfaces. A list interface that returns data without pagination is an anomaly that requires explicit documentation and an explicit truncation signal — not a valid design pattern.

### 3. Explicit truncation signaling

When a response hits a hard cap without a "has more" signal, the interface must surface a clear message rather than implying completeness. The exact wording (see §Truncation Message Wording) distinguishes "we know there are more" from "we cannot confirm whether there are more."

### 4. Query scope reduction first

Before displaying a large list, the interface must offer ways to narrow the query scope: by dataset, key, time range, status, tag, or other domain-relevant dimensions. The goal is to reduce single-request data volume, not to paginate through millions of rows.

### 5. Cursor and offset dual support

Pagination components must support both offset-based and cursor-based pagination modes, since different APIs use different protocols. Mode is declared at the component usage site, not baked into the component's internals.

---

## Known Interface Behaviors

These are documented facts about current API behavior. They inform component design decisions.

### `POST /metrics/score`

- Returns up to **20,000 rows** in a single response.
- No cursor or offset in the response — there is no "next page" mechanism.
- No explicit truncation flag — the response does not say whether 20,000 is the total or a cap.
- **Design implication**: when the response row count equals 20,000, show the truncation message (see §Truncation Message Wording). When it is under 20,000, show no truncation indicator. Never claim the data is complete.

### `listCheckpoints`

- Currently returns all checkpoints with no `take`, `skip`, or cursor parameters.
- No documented upper bound or truncation behavior.
- **Status**: known violation — does not conform to any of the three valid data contract forms.
- **Required action**: the owning team must decide between (a) adding a `take` upper bound, or (b) switching to cursor-based pagination. This is a Phase 0c follow-up item.

---

## Pagination vs. Virtual Scroll

These are two independent, complementary mechanisms. Neither substitutes for the other.

| Dimension | Pagination | Virtual Scroll |
|-----------|-----------|----------------|
| Controls | How many rows the **server** sends per request | How many rows the **browser** renders at once |
| Metric | Rows in the HTTP response body | DOM nodes in the page |
| Failure mode if missing | Full dataset transferred over the wire | Browser jank / memory pressure on large lists |
| Can replace pagination? | — | **No** |
| Can replace virtual scroll? | **No** | — |

Acceptance criteria for large list views require both independently:
1. First request returns ≤ pagination upper bound rows.
2. Page DOM simultaneously renders ≤ virtual scroll window size.

---

## Truncation Message Wording

When a response row count hits the known cap and the API provides no "has more" signal, use this exact copy:

> 已达到单次查询上限（20,000 条），实际结果可能更多。请缩小查询范围以获取完整数据。

Do **not** say "结果已截断" (results were truncated) because we cannot confirm truncation occurred — the total may actually be exactly 20,000. The message acknowledges the limit and suggests scope reduction, without asserting more data exists.

The message must be accompanied by scope-reduction affordances (filter by dataset / key / eval / time range).

---

## Three Data Contract Forms

Every list interface in SwanLab must declare which of these three forms it uses. This declaration drives component behavior selection.

| Form | Description | Server signals | Component behavior |
|------|-------------|---------------|-------------------|
| **Paginated rows** | Server returns one page; cursor or offset travels with the response | `cursor` or `{offset, total}` | Show pagination / "load more"; reset page on filter or sort change |
| **Paginated groups** | Server returns group directory with counts; group members fetched separately on expand | Group list + `member_count`; per-group cursor | Group directory is collapsible; "load more" scoped to the expanded group only; group-level loading states independent |
| **Full + explicit cap** | Server returns all results up to a hard cap; truncation is signaled explicitly | `truncated: true` or count equals known cap | No pagination UI; show truncation message when cap is hit; scope-reduction affordances always visible |

A list interface that does not conform to any of these three forms is a **known violation** and must be tracked as a pending alignment item until the owning team selects and implements a valid form.

---

## Known Violations (Pending Alignment)

| Interface | Current behavior | Violation | Required fix |
|-----------|-----------------|-----------|-------------|
| `listCheckpoints` | Returns all, no limit, no cursor | No valid data contract form | Add `take`/cursor pagination or document hard cap with truncation signal |
| `POST /metrics/score` | Returns up to 20k, no `truncated` flag | Partial "full + cap" — missing explicit truncation signal | Add `truncated: true` to response when row count equals cap |

Owners should resolve these before the corresponding views enter Phase 0c scenario validation.
