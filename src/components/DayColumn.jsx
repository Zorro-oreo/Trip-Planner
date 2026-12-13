import { Fragment, memo, useMemo, useState } from 'react';
import ActivityCard from './ActivityCard.jsx';
import InlineEditor from './InlineEditor.jsx';
import { cardMatches, dayTotals, formatDuration, formatMoney } from '../utils/helpers.js';
import { validateDayTitle } from '../utils/validators.js';
import { btn } from '../utils/styles.js';

const VIRTUALIZE_AFTER = 30;
const ROW_HEIGHT = 124;
const LIST_HEIGHT = 620;
const OVERSCAN = 4;

function VirtualCardList({ ids, renderCard }) {
  const [scrollTop, setScrollTop] = useState(0);
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(ids.length, Math.ceil((scrollTop + LIST_HEIGHT) / ROW_HEIGHT) + OVERSCAN);

  return (
    <div
      className="overflow-y-auto"
      style={{ height: LIST_HEIGHT }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <ul className="relative" style={{ height: ids.length * ROW_HEIGHT }}>
        {ids.slice(first, last).map((id, i) => renderCard(id, (first + i) * ROW_HEIGHT))}
      </ul>
    </div>
  );
}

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
  onMoveCard,
  onMoveBy,
}) {
  const [drop, setDrop] = useState(null);
  const totals = useMemo(() => dayTotals(day, cards), [day, cards]);
  const visibleIds = useMemo(
    () => day.cardIds.filter((id) => cardMatches(cards[id], filters)),
    [day.cardIds, cards, filters],
  );

  const handleDragOver = (e) => {
    if (day.archived) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cardEls = [...e.currentTarget.querySelectorAll('[data-card-id]')];
    const next = cardEls.find((el) => {
      const rect = el.getBoundingClientRect();
      return e.clientY < rect.top + rect.height / 2;
    });
    const beforeId = next ? next.dataset.cardId : null;
    setDrop((current) => (current?.beforeId === beforeId ? current : { beforeId }));
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDrop(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    if (cardId) onMoveCard(cardId, day.id, drop?.beforeId ?? null);
    setDrop(null);
  };

  const dropLine = <li aria-hidden="true" className="h-1 rounded-full bg-blue-600" />;

  const renderCard = (id, top) => (
    <ActivityCard
      key={id}
      card={cards[id]}
      currency={currency}
      top={top}
      height={ROW_HEIGHT - 8}
      onOpen={onOpenCard}
      onDelete={onDeleteCard}
      onMoveBy={onMoveBy}
    />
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

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`min-h-24 flex-1 rounded-lg p-1 ${drop ? 'bg-blue-100 ring-2 ring-blue-600 dark:bg-blue-950/50' : ''}`}
      >
        {visibleIds.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-sm text-slate-600 dark:border-slate-600 dark:text-slate-400">
            {day.cardIds.length === 0 ? 'No activities yet.' : 'No activities match the filters.'}
          </p>
        ) : visibleIds.length > VIRTUALIZE_AFTER ? (
          <VirtualCardList ids={visibleIds} renderCard={renderCard} />
        ) : (
          <ul className="flex flex-col gap-2">
            {visibleIds.map((id) => (
              <Fragment key={id}>
                {drop?.beforeId === id && dropLine}
                {renderCard(id)}
              </Fragment>
            ))}
            {drop && drop.beforeId === null && dropLine}
          </ul>
        )}
      </div>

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

function sameColumn(prev, next) {
  for (const key in next) {
    if (key !== 'cards' && prev[key] !== next[key]) return false;
  }
  return next.day.cardIds.every((id) => prev.cards[id] === next.cards[id]);
}

export default memo(DayColumn, sameColumn);
