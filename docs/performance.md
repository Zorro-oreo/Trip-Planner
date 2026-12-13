# Performance Analysis (500+ activity dataset)

Dataset: 520 activities across 13 day columns (40 per column), loaded with the
**Load 500+ demo activities** button in the toolbar.

![React Profiler – editing one card with 520 activities](profiler.png)

![Vite production build showing code-split chunks](build-output.png)

## Render bottlenecks and applied optimizations

Before optimizing, every `DayColumn` received the whole `cards` object as a prop. Because
the reducer creates a new `cards` object on every edit, `React.memo` could not help: editing
one card re-rendered all 13 columns and every card inside them. I fixed this with a custom
`memo` comparison (`sameColumn`) that only checks the cards listed in that column's own
`cardIds`. Measured with render counters, a single edit now re-renders exactly one column
and one card instead of the whole board; the Profiler shows the save committing in 6.3 ms
with every other column skipped.

The second bottleneck was DOM size: 520 cards meant over 500 card nodes, each with buttons
and tags. Any column with more than 30 cards now uses custom windowing (`VirtualCardList`):
it renders only the rows inside a fixed 620 px viewport plus 4 rows of overscan, positioned
absolutely inside a spacer of full height. The DOM went from 520 cards to about 117, and
scrolling swaps rows instead of growing the page. Rows receive their position as a number
(`top`) rather than a new style object, so `memo` still skips unchanged rows.

Filter typing re-filters every column, so the board reads `useDeferredValue(filters)`,
which keeps the search input responsive while columns update. Finally,
`ActivityDetailModal`, `ConflictModal` and the MSW worker are code-split with
`React.lazy`/dynamic `import()`, which keeps the main bundle at about 254 kB.
