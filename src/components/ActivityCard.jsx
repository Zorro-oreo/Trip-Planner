import { memo } from 'react';
import { formatDuration, formatMoney } from '../utils/helpers.js';

function ActivityCard({ card, currency, onOpen, onDelete }) {
  return (
    <li className="group rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => onOpen(card.id)}
          className="flex-1 text-left font-medium hover:underline"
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
          ✕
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
    </li>
  );
}

export default memo(ActivityCard);
