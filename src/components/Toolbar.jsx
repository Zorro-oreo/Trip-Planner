import { useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useTrip } from '../context/tripContext.js';
import { createSeedTrip } from '../utils/seed.js';
import { CATEGORY_TAGS, countMatches, hasFilters, tripTotals } from '../utils/helpers.js';
import { validateDayTitle } from '../utils/validators.js';
import { btn, btnPrimary, input } from '../utils/styles.js';

export default function Toolbar({ showArchived, onToggleArchived, filters, onFiltersChange }) {
  const { hydrated, data, dispatch, actions, canUndo, canRedo, notify } = useTrip();
  const [dayTitle, setDayTitle] = useState('');
  const [error, setError] = useState(null);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const totals = useMemo(() => tripTotals(data), [data]);
  const matches = useMemo(() => countMatches(data, filters), [data, filters]);
  const filtering = hasFilters(filters);

  const addDay = (e) => {
    e.preventDefault();
    const message = validateDayTitle(dayTitle);
    setError(message);
    if (message) return;
    dispatch(actions.addDay(dayTitle.trim()));
    setDayTitle('');
  };

  const toggleTag = (tag) =>
    onFiltersChange({
      ...filters,
      tags: filters.tags.includes(tag)
        ? filters.tags.filter((t) => t !== tag)
        : [...filters.tags, tag],
    });

  const loadSeed = () => {
    const seed = createSeedTrip();
    dispatch(actions.hydrate(seed, seed));
    setConfirmSeed(false);
    notify(`Loaded ${Object.keys(seed.cards).length} demo activities.`);
  };

  if (!hydrated) return null;

  return (
    <section
      aria-label="Trip tools"
      className="space-y-3 border-b border-slate-200 p-4 dark:border-slate-700"
    >
      <div className="flex flex-wrap items-start gap-4">
        <form onSubmit={addDay} className="flex items-start gap-2">
          <div>
            <input
              name="dayTitle"
              aria-label="New day name"
              aria-invalid={Boolean(error)}
              placeholder="e.g. Day 3: Giza"
              className={`${input} w-48!`}
              value={dayTitle}
              onChange={(e) => setDayTitle(e.target.value)}
            />
            {error && (
              <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
          <button type="submit" className={btnPrimary}>
            Add day
          </button>
        </form>

        <div className="flex gap-2">
          <button
            type="button"
            className={btn}
            disabled={!canUndo}
            onClick={() => dispatch(actions.undo())}
          >
            Undo
          </button>
          <button
            type="button"
            className={btn}
            disabled={!canRedo}
            onClick={() => dispatch(actions.redo())}
          >
            Redo
          </button>
        </div>

        <label className="flex items-center gap-2 self-center text-sm">
          <input
            type="checkbox"
            name="showArchived"
            checked={showArchived}
            onChange={onToggleArchived}
          />
          Show archived days
        </label>

        <button type="button" className={btn} onClick={() => setConfirmSeed(true)}>
          Load 500+ demo activities
        </button>

        <p className="ml-auto self-center text-sm">
          <strong>{totals.activities}</strong> scheduled activities
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          name="q"
          aria-label="Search activities"
          placeholder="Search activities…"
          className={`${input} w-64!`}
          value={filters.q}
          onChange={(e) => onFiltersChange({ ...filters, q: e.target.value })}
        />

        <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {CATEGORY_TAGS.map((tag) => {
            const active = filters.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-400 text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {filtering && (
          <button
            type="button"
            className={btn}
            onClick={() => onFiltersChange({ q: '', tags: [] })}
          >
            Clear filters
          </button>
        )}

        <p aria-live="polite" className="text-sm text-slate-700 dark:text-slate-300">
          {filtering && `Showing ${matches.shown} of ${matches.total} activities`}
        </p>
      </div>

      {confirmSeed && (
        <ConfirmDialog
          title="Load demo data?"
          message="This replaces your current trip with 520 generated activities across 13 days. Your current trip and undo history will be lost."
          confirmLabel="Load demo data"
          onConfirm={loadSeed}
          onCancel={() => setConfirmSeed(false)}
        />
      )}
    </section>
  );
}
