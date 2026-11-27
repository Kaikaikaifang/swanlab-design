# Information Architecture & Navigation

> **Authority**: Phase 0a product experience architecture (SwanArchitect, confirmed 2026-11-27).
> This document defines the navigation model for all three platforms. Component and page designs must conform to these models.

---

## Core Object Hierarchy

```
User
 └─ Project（项目：一组相关实验）
     ├─ Experiment（实验：一次训练 run）
     │    ├─ Metric（指标时序）
     │    ├─ Chart（图表：指标的视图组织）
     │    ├─ Checkpoint（存档点）
     │    └─ Eval（评测：一次模型评测）
     │         └─ Score（评测分数，按 dataset/key 分组）
     └─ Dashboard（跨实验聚合图表）
```

**Key relationships:**
- A Project is the primary organizational boundary. Users work within one project at a time.
- An Experiment is the central object — most user tasks start or end at an experiment.
- Eval and Score are always children of an Experiment, never standalone objects.
- Dashboard aggregates across experiments within a project; it has no children of its own.
- Checkpoint is a child of Experiment but accessed infrequently (not a primary navigation target).

---

## Web Navigation Model

### Structure: Two-layer + contextual sidebar

**Layer 1 — Project space**
- Entry: login → project list.
- A single project is the primary work container. Switching projects reloads the sidebar context.
- Project list is a lightweight landing page, not a dashboard.

**Layer 2 — Three sections within a project**
1. **Experiments** — experiment list, multi-experiment comparison view.
2. **Evaluations** — eval list, score table per eval.
3. **Dashboards** — aggregated cross-experiment charts.
4. **Settings** — project settings (separate from the three main sections, not a primary destination).

**Sidebar**
- Persistent left sidebar = current project context.
- Top of sidebar: project switcher (name + dropdown).
- Below: Experiments / Evaluations / Dashboards / Settings nav items.
- Sidebar does not change when navigating within a section.

### Detail pages

Detail pages (Experiment detail, Eval detail) are **not navigation nodes**. They are reached from lists and return to lists via breadcrumb.

| Page | Route pattern | Back target |
|------|--------------|-------------|
| Experiment detail | `/projects/:pid/experiments/:eid` | Experiment list |
| Eval detail | `/projects/:pid/experiments/:eid/evals/:vid` | Eval list (or Experiment detail) |
| Checkpoint list | `/projects/:pid/experiments/:eid/checkpoints` | Experiment detail |

**Experiment detail internal tabs** (do not nest deeper):
- Overview (summary stats, status, config)
- Charts (metric time series, all keys)
- Logs (training stdout/stderr)
- Checkpoints (checkpoint list for this experiment)

No tab within a detail page may introduce another level of tab navigation.

### Comparison view

The multi-experiment comparison view lives within the Experiments section, not in a separate navigation node. It is a mode of the experiment list (select experiments → enter comparison), not a standalone page.

---

## Mobile Navigation Model

Mobile is a **monitoring device**, not a full workstation. All interaction exists to serve the "look" use case. No management, no eval access, no dashboard editing.

### Structure: Two bottom tabs

| Tab | Contents |
|-----|----------|
| **Projects** | Project list → Experiment list (per project) → Experiment detail (read-only metric charts, status, basic config) |
| **Notifications** | Training event stream (experiment started / finished / crashed). Tap → deep link to experiment detail at the relevant state |

**Constraints:**
- No tab beyond these two.
- Experiment detail on mobile shows simplified charts only (no full log viewer, no checkpoint list).
- No comparison view.
- No eval or score views (score summary in experiment overview is optional for a future phase).
- Filter on experiment list: lightweight (by name, status). No advanced filter UI.

---

## Desktop Navigation Model

Desktop shares the Web information architecture (same build artifact) and adds three desktop-native capabilities:

| Capability | Description |
|-----------|-------------|
| **System tray** | Persistent indicator: "N experiments running." Clicking opens the app to the experiment list. |
| **System notifications** | Push notification on experiment finished / crashed, with deep link to the experiment detail. |
| **Multi-window** | Multiple projects can be open in parallel windows. Each window is an independent project context. |

Desktop does not introduce new navigation nodes beyond what Web provides. The desktop-specific features are OS integrations layered on top of the Web IA.

---

## Task-to-Platform Mapping

| Task | Web | Mobile | Desktop |
|------|-----|--------|---------|
| **T1** Look at results / compare experiments | ✅ Full feature set | Read-only metric charts | ✅ Full feature set |
| **T2** Find a historical experiment | ✅ Full filter | ✅ Lightweight filter (name, status) | ✅ Full filter |
| **T3** Group comparison (multi-seed) | ✅ | ❌ | ✅ |
| **T4** Eval result review | ✅ | ❌ (score summary: optional future) | ✅ |
| **T5** Training anomaly response | ✅ | ✅ Push notification → error scene | ✅ System notification → error scene |
| **T6** Self-hosted admin | ✅ | ❌ | ✅ |

**Three-platform principle**: Web is the full workbench. Mobile is a monitor. Desktop is Web plus OS integration. No feature parity across platforms — platform assignment follows the task.

---

## Detail Page Conventions

1. **Detail pages are not navigation nodes.** They are reached by clicking a list row and exited via breadcrumb. No global nav item points directly to a detail page.
2. **Breadcrumb always leads back to the list.** The breadcrumb trail is: Project name > Section name > Object name. Clicking the section name returns to the section's list.
3. **Tabs within detail pages are flat.** A detail page may use tabs to organize its own content (e.g. Experiment detail: Overview / Charts / Logs / Checkpoints). No tab may contain another tab group.
4. **Detail page URL is stable and shareable.** A direct link to an experiment detail must resolve correctly, including for archived and soft-deleted objects (which show a tombstone state rather than 404).
5. **Back navigation does not lose list state.** Filter, sort, and scroll position in the originating list are preserved when the user returns from a detail page.

---

## Design Decisions Log

These decisions were made in Phase 0a and are closed. They inform but do not reopen for discussion in Phase 0b/0c.

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Three user roles (Researcher / Team Lead / Admin) | Adopted | Sufficient to drive information density and entry-point priority; no new design variants needed beyond these three |
| Mobile: two tabs (Projects + Notifications) | Adopted | Mobile use case is purely "look"; two tabs serve all monitoring scenarios without deeper navigation hierarchy |
| Phase 0c first scenario: Experiment detail chart area | Adopted | Covers real-time refresh, downsampling, multi-chart layout, and status badge in a single validation — most efficient stress test of the token layer |
| Three-platform model (Web full / Mobile monitor / Desktop Web+OS) | Adopted | Platforms have different task profiles; feature parity across platforms wastes effort and degrades each platform's native experience |
| Eval as child of Experiment | Adopted | Eval always belongs to a specific model run; standalone eval navigation would require duplicating the experiment context |
