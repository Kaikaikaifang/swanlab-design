# State Machines & Object Lifecycle

> **Authority**: Phase 0a product experience architecture (SwanArchitect, confirmed 2026-11-27).
> These state definitions drive component variant design across all three platforms.

---

## Experiment State Machine

### Diagram

```mermaid
stateDiagram-v2
    [*] --> RUNNING : SDK 启动实验

    RUNNING --> FINISHED : 训练正常完成
    RUNNING --> CRASHED  : 训练异常终止
    RUNNING --> STOPPED_BY_USER : 用户手动停止

    FINISHED --> ARCHIVED : 用户归档
    ARCHIVED --> FINISHED : 用户取消归档

    CRASHED --> ARCHIVED : 用户归档
    STOPPED_BY_USER --> ARCHIVED : 用户归档
```

### State Definitions & UI Obligations

| State | Terminal? | Status token | UI obligations |
|-------|-----------|-------------|----------------|
| `RUNNING` | No | `status.running` | Real-time metric refresh (latest step); show elapsed time; data freshness indicator = **live** |
| `FINISHED` | Yes | `status.finished` | Completion badge; default candidate for comparison view; no freshness indicator |
| `CRASHED` | Yes | `status.crashed` | Error summary **must** appear on the status badge (error message, last step); direct link to log at error step (T5 entry point) |
| `STOPPED_BY_USER` | Yes | `status.stopped` | Badge indicates user action; no error summary required |
| `ARCHIVED` | Soft | `status.archived` | Hidden from list by default; accessible via "Show archived" toggle; reversible |

**Rule**: `FINISHED` is the only state that maps to "success" in the UI. `CRASHED` and `STOPPED_BY_USER` are distinct terminal states and must never use green or checkmark iconography.

**Rule**: `CRASHED` must surface the error summary at every entry point where the experiment appears — list row, comparison panel, detail header. The error is not optional or hidden behind a click.

---

## Eval State Machine

### Diagram

```mermaid
stateDiagram-v2
    [*] --> PENDING : eval 任务创建

    PENDING --> RUNNING  : eval 开始执行
    RUNNING --> FINISHED : eval 执行完成
    RUNNING --> FAILED   : eval 执行失败

    PENDING  --> DELETED : 软删除（任意状态可触发）
    RUNNING  --> DELETED
    FINISHED --> DELETED
    FAILED   --> DELETED
```

### State Definitions & UI Obligations

| State | Terminal? | Status token | UI obligations |
|-------|-----------|-------------|----------------|
| `PENDING` | No | `status.pending` | Queued indicator; no progress bar unless ETA is available |
| `RUNNING` | No | `status.running` | Progress if available; data freshness = **live** |
| `FINISHED` | Yes | `status.finished` | Score table available; no freshness indicator |
| `FAILED` | Yes | `status.failed` | Error summary on badge; same rules as Experiment `CRASHED` |
| `DELETED` | Soft | `status.deleted` | Hidden from list by default; accessible via trash/filter; score data may be unavailable |

**Rule**: `FINISHED` and `FAILED` use different tokens (`status.finished` vs `status.failed`). They must not share color or iconography.

**Rule**: Soft-deleted evals (`DELETED`) are still addressable by URL. The detail page must handle the deleted state gracefully (show tombstone, not 404).

---

## Checkpoint Model

Checkpoints have no meaningful state machine. They are either present or soft-deleted.

### Attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `id` | UUID | Stable identifier |
| `experiment_id` | UUID | Parent experiment |
| `step` | Integer | Training step at which the checkpoint was saved |
| `tags` | String[] | User-defined labels; replaces legacy `CheckpointLabel` table |
| `created_at` | Timestamp | Server-side creation time |
| `deleted_at` | Timestamp \| null | Null = active; non-null = soft-deleted |

### UI Obligations

- Default list order: descending by `created_at`.
- Deleted checkpoints hidden by default; accessible via filter toggle.
- Tags are the primary user-facing label; display as chips next to the step number.
- **Known violation**: `listCheckpoints` currently has no pagination. See `data-scale.md` §Known Violations.

---

## Data Freshness Indicator

This is a **unified component** — a single "freshness chip" that appears wherever data currency matters. It replaces per-page ad-hoc freshness labels.

The indicator has three states:

| State | Token | Icon behavior | Label |
|-------|-------|--------------|-------|
| `live` | `freshness.live` | Animated green pulse dot | "实时" |
| `updating` | `freshness.updating` | Spinning ring (blue) | "更新中" |
| `stale` | `freshness.stale` | Static gray clock | "数据截至 HH:MM" |

### State Transitions

```
live ──(连接断开 / 训练结束)──→ stale
live ──(收到新数据包)──→ updating ──(渲染完成)──→ live
stale ──(重连成功)──→ updating ──(渲染完成)──→ live
```

### Rules

- The `live` state is only valid while the backing experiment is in `RUNNING` state. When the experiment reaches a terminal state, the freshness indicator is hidden entirely (not set to `stale`).
- The `stale` label "数据截至 HH:MM" shows the timestamp of the last received data point, not the current time.
- The freshness indicator and the experiment status badge are independent: one answers "is the experiment running?" and the other answers "how fresh is the data we're showing?"

---

## Cross-State UI Rules

These rules apply globally across all object types and all platforms.

1. **Green = FINISHED only.** No other state uses `status.finished` tokens or checkmark iconography.
2. **Error states carry error content.** `CRASHED` (Experiment) and `FAILED` (Eval) must surface an error summary at every display location — list row, detail header, comparison panel. Hiding the error behind a secondary click is not acceptable.
3. **Archived is not deleted.** `ARCHIVED` uses `status.archived` (gray) and is reversible. It must not use `status.deleted` tokens.
4. **Terminal states do not auto-refresh.** Once an experiment or eval reaches a terminal state, the client must stop polling / streaming. The freshness indicator is hidden.
5. **Status badges are not decorative.** Every list row that shows an experiment or eval must include the status badge. It is not optional in compact views.
6. **Soft-deleted items are addressable.** Both `ARCHIVED` experiments and `DELETED` evals and checkpoints must have working detail pages. The detail page must render the object's state gracefully.
