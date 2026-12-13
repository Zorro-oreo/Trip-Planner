import { useMemo } from 'react';
import InlineEditor from './InlineEditor.jsx';
import SyncStatus from './SyncStatus.jsx';
import { useTrip } from '../context/tripContext.js';
import { CURRENCIES, formatMoney, tripTotals } from '../utils/helpers.js';
import { btn, input } from '../utils/styles.js';

const validateBudget = (value) => value.trim() === '' || Number.isNaN(Number(value)) || Number(value) < 0 ? 'Budget must be a number of 0 or more.' : null;

export default function Header({ theme, onToggleTheme, currency, onCurrencyChange }) {
  const { hydrated, data, dispatch, actions } = useTrip();
  const totals = useMemo(() => tripTotals(data), [data]);
  const percent = totals.budget > 0 ? Math.min(100, (totals.spend / totals.budget) * 100) : 0;

  return (
    <header className="border-b border-slate-200 p-4 dark:border-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Smart Trip & Itinerary Planner</h1>
          {hydrated && (
            <p className="text-sm text-slate-700 dark:text-slate-300">{data.trip.name}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hydrated && <SyncStatus />}
          <label className="flex items-center gap-2 text-sm">
            Currency
            <select name="currency" className={`${input} w-auto!`} value={currency} onChange={(e) => onCurrencyChange(e.target.value)}>
              {Object.entries(CURRENCIES).map(([code, c]) => (
                <option key={code} value={code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className={btn} onClick={onToggleTheme}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </div>

      {hydrated && (
        <div className="mt-4 max-w-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              Spent <strong>{formatMoney(totals.spend, currency)}</strong> of{' '}
              <strong>{formatMoney(totals.budget, currency)}</strong>
            </span>
            <span className="flex items-center gap-1">
              Budget (L.E.):
              <InlineEditor value={String(totals.budget)} label="Trip budget in L.E." validate={validateBudget} onSave={(value) => dispatch(actions.setBudget(value))} className="font-semibold"/>
            </span>
          </div>
          <div role="progressbar" aria-label="Budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
            <div className={`h-2 rounded-full ${totals.overBudget ? 'bg-red-600' : 'bg-blue-600'}`} style={{ width: `${percent}%` }}/>
          </div>
          <p aria-live="polite" className="mt-1 text-sm font-semibold text-red-700 dark:text-red-400">
            {totals.overBudget && `Over budget by ${formatMoney(totals.spend - totals.budget, currency)}`}
          </p>
        </div>
      )}
    </header>
  );
}
