# Smart Trip & Itinerary Planner

An offline-first React app for planning a trip as a board of day columns and activity cards, with
live budget and time totals, drag-and-drop, URL-synced filters, undo/redo, and optimistic syncing
against a mock server.

**Stack:** React 19, Vite, Tailwind CSS 4, Mock Service Worker (MSW), ESLint (react, react-hooks,
jsx-a11y strict) and Prettier.

## Setup

Requires Node.js 20.19+ or 22.12+ (needed by Vite 8).

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run lint      # ESLint, should report 0 errors
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Seeding the 500+ activity dataset

Click **Load 500+ demo activities** in the toolbar and confirm. This replaces the current trip with
520 generated activities across 13 day columns (see `src/utils/seed.js`). Every column has more than
30 cards, so all of them use the windowed list. To return to the small sample trip, clear the site's
local storage in DevTools (Application → Local storage) and reload.

## Trying the main features

| Feature | How to try it |
|---|---|
| Add / rename / archive days | Toolbar "Add day", click a day title, "Archive" (restore via "Show archived days") |
| Activity CRUD | "+ Add activity", click a card title to view, then Edit or Delete |
| Drag and drop | Drag a card within a day or onto another day |
| Keyboard moves | Focus a card title and press Alt + arrow keys |
| Shortcuts | Ctrl+Z undo, Ctrl+Y redo, Ctrl+N or Alt+N new activity (Chrome reserves Ctrl+N, so use Alt+N there) |
| URL filters | Search or toggle tags, then refresh or share the URL, e.g. `?tag=Food&q=museum` |
| Optimistic rollback | Set **Server** to "Fail (500)" in the header, then edit a card |
| Conflict resolution | Set **Server** to "Conflict (409)", then edit a card |
| Offline queue | DevTools → Network → Offline, make edits, then go back online |

## Project structure

```
src/
  components/   ItineraryBoard, DayColumn, ActivityCard, ActivityDetailModal, ConflictModal,
                ConfirmDialog, Modal, Header, Toolbar, SyncStatus, InlineEditor, Toast, ErrorBoundary
  context/      TripProvider.jsx, tripReducer.js, tripContext.js
  mocks/        handlers.js, browser.js, serverMode.js
  services/     api.js, storage.js
  utils/        helpers.js, validators.js, seed.js, styles.js
docs/           accessibility audit, performance analysis, profiler and build screenshots
```

## Architecture & Engineering Trade-offs

**Component hierarchy.** `App` owns UI-only state (theme, display currency, the "show archived"
toggle and the active filters) and renders `Header`, `Toolbar` and `ItineraryBoard` inside
`TripProvider`. The board maps day columns to `DayColumn`, which renders `ActivityCard`s and owns
its drag-over highlight. Modals share one `Modal` component built on the native `<dialog>` element,
which gives focus containment and Esc handling, with a small Tab loop added on top.

**State and URL synchronization.** All trip data lives in one `useReducer` inside `TripProvider` and
changes only through typed actions. The data is normalized (`days`, `cards` and `dayOrder`), so an
edit replaces a single card object and leaves every other object untouched. Undo/redo keeps `past`
and `future` stacks of whole snapshots; structural sharing makes that cheap, and the stack is capped
at 100. Filters are deliberately not in the reducer, because they must never change stored data.
They live in `App` state and are synced both ways with `URLSearchParams`: an effect writes them to
the address bar (`pushState` for tags so Back works, `replaceState` while typing), and a `popstate`
listener reads them back.

**Optimistic UI and rollback.** Every edit is applied by the reducer first, so the UI and totals
update instantly. The reducer also keeps `confirmed`, the last state the server accepted. The sync
queue is simply the difference between `confirmed` and the current state, so offline edits survive
reloads and repeated edits to one card collapse into one mutation. `flush()` sends the queue in one
batch to `/api/sync`. Success moves `confirmed` forward with the server's version numbers; a 500
dispatches `ROLLBACK`, which restores `confirmed` and shows an error toast; a 409 opens
`ConflictModal`. Syncing runs after each change, on the `online` event and every 45 seconds. The
trade-off is that a failed batch reverts every unsent edit, not only the last one, but the state
stays consistent because a card move never half-succeeds.

**Performance.** `ActivityCard` uses `React.memo`, and the board's callbacks use `useCallback`.
Plain `memo` on `DayColumn` was not enough, because each column received the whole `cards` object,
which changes on every edit. A custom comparison now checks only the column's own cards, so one edit
re-renders one column. Columns with more than 30 cards use custom windowing with fixed-height rows.
Filtering reads `useDeferredValue` so typing stays responsive, and both modals plus MSW are
code-split. Details are in `docs/performance.md`.

**Debugging challenge: losing keyboard focus.** Moving a card with Alt + Right worked visually,
but focus disappeared after every move, so a keyboard user could not press the shortcut twice.
React DevTools showed why: the card's `key` stayed the same, but because it moved to a different
parent list, React unmounted the old element and mounted a new one, and the focused button no
longer existed. The fix records the moved card in `moved` state, and an effect then finds the card
by its `data-card-id` attribute and focuses its button again. Mouse drags skip this step, so the
page does not jump focus while dragging.
