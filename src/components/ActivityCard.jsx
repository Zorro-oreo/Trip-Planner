import { memo, useState } from 'react';
import { formatDuration, formatMoney } from '../utils/helpers.js';

const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

function ActivityCard({ card, currency, top, height, onOpen, onDelete, onMoveBy }) {
  const [dragging, setDragging] = useState(false);

  const handleKeyDown = (e) => {
    if (!e.altKey || !ARROWS[e.key]) return;
    e.preventDefault();
    onMoveBy(card.id, ARROWS[e.key]);
  };

  return (
    <li
      style={
        top === undefined ? undefined : { position: 'absolute', top, left: 0, right: 0, height }
      }
    >
      <div
        draggable
        data-card-id={card.id}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', card.id);
          e.dataTransfer.effectAllowed = 'move';
          setDragging(true);
        }}
        onDragEnd={() => setDragging(false)}
        className={`h-full cursor-grab overflow-hidden rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800 ${dragging ? 'opacity-40' : ''}`}
      >
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={() => onOpen(card.id)}
            onKeyDown={handleKeyDown}
            aria-describedby="move-hint"
            className="min-w-0 flex-1 truncate text-left font-medium hover:underline"
            aria-label={`Open ${card.title}`}
          >
            {card.title}
          </button>
          <button
            type="button"
            onClick={() => onDelete(card.id)}
            aria-label={`Delete ${card.title}`}
            className="rounded px-1 text-slate-600 hover:bg-red-100 hover:text-red-700 dark:text-slate-300 dark:hover:bg-red-900/40"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          {formatDuration(card.duration)} · {formatMoney(card.cost, currency)}
        </p>
        {card.tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1" aria-label="Tags">
            {card.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-900 dark:bg-blue-900/50 dark:text-blue-100"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

export default memo(ActivityCard);
