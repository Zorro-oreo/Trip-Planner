import { memo, useMemo } from 'react';
import ActivityCard from './ActivityCard.jsx';
import InlineEditor from './InlineEditor.jsx';
import { cardMatches, dayTotals, formatDuration, formatMoney } from '../utils/helpers.js';
import { validateDayTitle } from '../utils/validators.js';
import { btn } from '../utils/styles.js';

function DayColumn({
  day,
  cards,
  currency,
  filters,
  onAddCard,
  onOpenCard,
  onDeleteCard,
  onRename,
  onArchive,
}) {
  const totals = useMemo(() => dayTotals(day, cards), [day, cards]);
  const visibleIds = useMemo(
    () => day.cardIds.filter((id) => cardMatches(cards[id], filters)),
    [day.cardIds, cards, filters],
  );

  return (
    <section
      aria-label={day.title}
      className={`flex w-72 shrink-0 flex-col rounded-xl bg-slate-100 p-3 dark:bg-slate-800/60 ${day.archived ? 'opacity-60' : ''}`}
    >
      <header className="mb-3 space-y-1">
        <InlineEditor
          value={day.title}
          label="Day name"
          validate={validateDayTitle}
          onSave={(title) => onRename(day.id, title)}
          className="w-full font-semibold"
        />
        <p className="text-sm text-slate-700 dark:text-slate-300">
          {formatDuration(totals.duration)} · {formatMoney(totals.cost, currency)} · {totals.count}{' '}
          {totals.count === 1 ? 'activity' : 'activities'}
        </p>
        {totals.overpacked && (
          <p
            role="status"
            className="inline-block rounded bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-950"
          >
            ⚠ Overpacked Day (over 12h scheduled)
          </p>
        )}
      </header>

      {visibleIds.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-sm text-slate-600 dark:border-slate-600 dark:text-slate-400">
          {day.cardIds.length === 0 ? 'No activities yet.' : 'No activities match the filters.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visibleIds.map((id) => (
            <ActivityCard
              key={id}
              card={cards[id]}
              currency={currency}
              onOpen={onOpenCard}
              onDelete={onDeleteCard}
            />
          ))}
        </ul>
      )}

      <div className="mt-3 flex gap-2">
        {!day.archived && (
          <button type="button" className={`${btn} flex-1`} onClick={() => onAddCard(day.id)}>
            + Add activity
          </button>
        )}
        <button type="button" className={btn} onClick={() => onArchive(day.id, !day.archived)}>
          {day.archived ? 'Restore' : 'Archive'}
        </button>
      </div>
    </section>
  );
}

export default memo(DayColumn);
