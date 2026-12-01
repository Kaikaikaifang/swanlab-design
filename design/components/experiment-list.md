# Experiment List — State & Responsive Spec

> Phase 4 contract. The page uses design-system primitives and product-state rules; it does not replicate the legacy Cloud layout.

## 1. Data contract

- Form: **paginated rows**. Never use an unbounded “load all” request.
- Source: `GET /project/:username/:projname/runs?page&size&search` → `{ size, total, pages, list }`.
- Default `size=20`; every request must satisfy `size<=100`. This phase has no page-size selector.
- Empty results use `total=0` and `pages=0`; do not rewrite this to a fictitious one-page result.
- Do not add status filtering until the backend contract supports it. Filtering only the current page must never be presented as project-wide filtering.
- The real list endpoint has no `duration` field. Phase 4 shows `finishedAt` as the fourth column (`—` while running); do not substitute an unbounded runs/shows endpoint or derive a misleading duration from timestamps. Accurate runtime needs a separate backend contract.
- The consumer owns request cancellation or latest-request-wins handling so a slower old search/page response cannot replace newer data.

## 2. URL and navigation state

- Project scope, `search` and `page` are represented in the URL. A shared or refreshed URL restores the same query.
- Changing search text resets offset pagination to page 1. The consumer, not `PaginationBar`, performs this reset.
- Pagination changes update the URL and request only the selected page.
- The experiment name is the navigation affordance. If the whole row is clickable, interactive descendants keep their own behavior and must not trigger row navigation.
- Selection checkboxes only change selection. Clicking a checkbox or its label never opens the experiment.
- Returning from detail preserves the list URL, search, page and scroll position. Do not silently restart at page 1.

## 3. Required states

| State | Required treatment | Pagination |
|---|---|---|
| Initial loading | Keep the list header and row geometry with skeleton rows. Do not use a full-screen spinner. | Show the reserved bar area or a loading `PaginationBar`; controls cannot emit navigation. |
| Page/search loading | Keep the current layout stable and expose `aria-busy`. Disable previous/next while the request is pending. | `loading=true`; no page callbacks. |
| Project empty | Search is empty and the project has no experiments. Show a project-level empty state with the next action for creating/connecting the first experiment. | Hide the bar, or show the specified `pages=0` empty summary; never allow navigation. |
| Search no results | Search is non-empty and the result is empty. Keep the query visible, explain that no experiments match, and provide a clear-search action. | Same empty behavior; clearing search returns to page 1. |
| Request failed | Show a visible error region and a native retry button. Retry preserves the current search and page. Never present an error as an empty project. | Disable navigation while retrying. If old rows remain visible, mark the region busy/stale rather than blanking it. |
| Success | Render name, status, creation time and finish time using semantic tokens and `StatusBadge`. | Controlled `PaginationBar` with the response's `page/pages/total/size`. |

Loading, empty and error are mutually exclusive presentations of the current request state; an error must not fall through to either empty variant.

## 4. Pagination behavior

- Use the controlled `PaginationBar` contract in `packages/ui/src/components/PaginationBar.tsx`.
- `page` is 1-based. `pages=0` or `total=0` disables both controls and shows only the total.
- Previous/next never emits the current page, a page below 1, or a page above `pages`.
- `loading` and `disabled` suppress both controls. The navigation landmark uses `aria-label="分页"` and `aria-busy` for loading.
- `size` is used only to compute the visible range summary. It does not imply a page-size control.
- Direct page jumping is consumer-owned in this phase. If an external jump input is used, it validates integers and the same `1...pages` bounds before calling `onPageChange`.

## 5. Narrow screens and touch

At 390px page width:

- `document.documentElement.scrollWidth` must not exceed the viewport; a wide table inside a horizontal scroller is not by itself a passing page layout.
- Rows become a compact two-line presentation: experiment name and status stay primary; creation time and finish time move to secondary metadata rather than forcing desktop column widths.
- Long experiment names wrap or truncate without pushing actions off-screen. Selection and navigation remain separate hit areas.
- Pagination summary takes its own row; previous/next and the current-page label wrap below it. Buttons are at least 44px high on touch layouts.
- Search, empty, error and skeleton states follow the same width constraints as the loaded list.

## 6. Acceptance checklist

- [ ] Initial loading, project empty, search no results, request failure/retry and success are all distinguishable.
- [ ] Search and page survive refresh and return from detail; search resets to page 1.
- [ ] Name navigation and checkbox selection do not trigger each other.
- [ ] Every request is bounded (`size<=100`); there is no client-side pretence of global status filtering.
- [ ] Pagination cannot emit invalid or duplicate page changes at first, last, empty, loading or disabled states.
- [ ] Boring Gray semantic tokens cover all color and typography; no hardcoded brand color is introduced.
- [ ] Keyboard and screen-reader labels work; touch controls meet the 44px target.
- [ ] At 390px there is no page-level horizontal overflow.
