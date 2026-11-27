# Foundations

This directory contains the authoritative design constraints and structural models that underpin every component and page in SwanLab. All component and page designs must conform to these documents.

**Source of authority**: Phase 0a product experience architecture, authored by SwanArchitect and confirmed 2026-11-27. Phase 0c scenario validation will verify these constraints against real user tasks.

---

## Documents

| File | Description |
|------|-------------|
| [`data-scale.md`](./data-scale.md) | Data scale characteristics, the five pagination/truncation design principles, three data contract forms, known API violations |
| [`state-machines.md`](./state-machines.md) | Experiment and Eval state machines with UI obligations per state; Checkpoint model; unified Data Freshness Indicator component; cross-state UI rules |
| [`information-architecture.md`](./information-architecture.md) | Core object hierarchy; Web / Mobile / Desktop navigation models; task-to-platform mapping (T1–T6); detail page conventions; closed design decisions log |

---

## How to use these documents

- **Starting a new component**: read `state-machines.md` for the states the component must handle, and `data-scale.md` for the data contract form it must declare.
- **Starting a new page or view**: read `information-architecture.md` for where the page lives in the navigation model and what its back-navigation target is.
- **Reviewing a PR**: use the cross-state UI rules in `state-machines.md` and the pagination constraints in `data-scale.md` as a checklist.

Phase 0c will produce scenario-specific validation documents in `design/scenarios/` that cross-reference these foundations.
