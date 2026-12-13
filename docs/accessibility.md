# Accessibility Audit (axe-core)

**Tool:** axe-core 4.14.1, run in Chromium against the production build (`npm run build && npm run preview`).
**Rule sets:** WCAG 2.0 A/AA, WCAG 2.1 A/AA and axe best practices.
**Result:** 0 violations in every tested state, so there are no critical or serious issues.

| Screen state | Violations | Critical | Serious | Passing rules |
|---|---|---|---|---|
| Board (light) | 0 | 0 | 0 | 38 |
| Board (dark) | 0 | 0 | 0 | 38 |
| Activity detail modal (view) | 0 | 0 | 0 | 19 |
| Activity modal (edit, with errors) | 0 | 0 | 0 | 20 |
| Confirm dialog | 0 | 0 | 0 | 17 |
| Filters with empty results | 0 | 0 | 0 | 35 |
| Conflict modal | 0 | 0 | 0 | 22 |
| 500+ activities (virtualized) | 0 | 0 | 0 | 40 |
| 500+ activities (dark) | 0 | 0 | 0 | 40 |

The full machine-readable output is in [`axe-report.json`](axe-report.json).

## Issues found and fixed during the audit

| Rule | Impact | Problem | Fix |
|---|---|---|---|
| `region` | Moderate | Toolbar controls were outside any landmark | Toolbar is now a `<section aria-label="Trip tools">` |
| Chrome Issues panel | n/a | Four form fields had no `id` or `name` | Every input, select and textarea now has a `name` |

## Items marked "needs review" by axe

axe cannot judge icon-only content automatically, so it lists the **✕** delete buttons for manual review
(`color-contrast`, `label-content-name-mismatch`). Checked by hand:

- Each button has a descriptive `aria-label` ("Delete Egyptian Museum"), and the ✕ glyph is `aria-hidden`.
- The glyph uses `slate-600` on white (about 7.6:1), above the 3:1 needed for non-text contrast.

## Manual keyboard and screen reader checks

- **Focus trap:** `ActivityDetailModal`, `ConflictModal` and `ConfirmDialog` all use `Modal.jsx`
  (native `<dialog>` with `showModal()`). Tab and Shift+Tab loop inside the dialog, Esc closes it,
  and focus returns to the element that opened it.
- **Keyboard workflows:** add (Alt+N or Ctrl+N, or "+ Add activity"), edit (Enter on a card, then Edit),
  delete (✕ or Delete, then confirm), move (Alt + arrow keys, focus follows the card), undo/redo (Ctrl+Z / Ctrl+Y).
- **Live regions:** budget warning (`aria-live` in the header), filter results ("Showing X of Y"),
  drag-and-drop and keyboard moves ("… moved to Day 2, position 1 of 3"), sync status and toasts.
- **Forms:** every field has a visible label; invalid fields get `aria-invalid` and a visible error message.
- **Not colour alone:** the overpacked warning uses an icon and text, changed rows in the conflict table say
  "(changed)", and the active tag filters use `aria-pressed`.
