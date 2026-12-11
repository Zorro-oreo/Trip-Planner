import { useMemo, useState } from 'react';
import { useTrip } from '../context/tripContext.js';
import { tripTotals } from '../utils/helpers.js';
import { validateDayTitle } from '../utils/validators.js';
import { btn, btnPrimary, input } from '../utils/styles.js';

export default function Toolbar({ showArchived, onToggleArchived }) {
  const { hydrated, data, dispatch, actions, canUndo, canRedo } = useTrip();
  const [dayTitle, setDayTitle] = useState('');
  const [error, setError] = useState(null);
  const totals = useMemo(() => tripTotals(data), [data]);

  const addDay = (e) => {
    e.preventDefault();
    const message = validateDayTitle(dayTitle);
    setError(message);
    if (message) return;
    dispatch(actions.addDay(dayTitle));
    setDayTitle('');
  };

  if (!hydrated) return null;

  return (
    <div className="flex flex-wrap items-start gap-4 border-b border-slate-200 p-4 dark:border-slate-700">
      <form onSubmit={addDay} className="flex items-start gap-2">
        <div>
          <input
            aria-label="New day name"
            aria-invalid={Boolean(error)}
            placeholder="e.g. Day 3: Giza"
            className={`${input} w-48`}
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
        <input type="checkbox" checked={showArchived} onChange={onToggleArchived} />
        Show archived days
      </label>

      <p className="ml-auto self-center text-sm">
        <strong>{totals.activities}</strong> scheduled activities
      </p>
    </div>
  );
}
