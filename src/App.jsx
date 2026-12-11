import { useEffect, useState } from 'react';
import TripProvider from './context/TripProvider.jsx';
import { useTrip } from './context/tripContext.js';
import { dayTotals, formatDuration, formatMoney, tripTotals } from './utils/helpers.js';

function StateTestPanel() {
  const { hydrated, data, canUndo, canRedo, dispatch, actions } = useTrip();

  if (!hydrated) return <p>Loading trip…</p>;

  const visibleDays = data.dayOrder.map((id) => data.days[id]).filter((d) => !d.archived);
  const totals = tripTotals(data);
  const firstDay = visibleDays[0];
  const lastDay = visibleDays[visibleDays.length - 1];

  const btn =
    'rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-800';

  return (
    <div className="space-y-4">
      <p>
        Spend {formatMoney(totals.spend)} / budget {formatMoney(totals.budget)} ·{' '}
        {totals.activities} activities
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btn}
          onClick={() => dispatch(actions.addDay(`Day ${data.dayOrder.length}`))}
        >
          Add day
        </button>
        <button
          type="button"
          className={btn}
          onClick={() =>
            dispatch(
              actions.addCard(
                { title: 'Test activity', duration: 60, cost: 250, tags: ['Food'] },
                firstDay.id,
              ),
            )
          }
        >
          Add card to “{firstDay.title}”
        </button>
        <button
          type="button"
          className={btn}
          disabled={firstDay.cardIds.length === 0}
          onClick={() => dispatch(actions.moveCard(firstDay.cardIds[0], lastDay.id, 0))}
        >
          Move first card to “{lastDay.title}”
        </button>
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
      <div className="grid gap-4 sm:grid-cols-3">
        {visibleDays.map((day) => {
          const t = dayTotals(day, data.cards);
          return (
            <section
              key={day.id}
              className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
            >
              <h2 className="font-semibold">{day.title}</h2>
              <p className="text-sm">
                {formatDuration(t.duration)} · {formatMoney(t.cost)}
              </p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {day.cardIds.map((id) => (
                  <li key={id}>{data.cards[id].title}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    return () => root.classList.remove('dark');
  }, [theme]);

  return (
    <TripProvider>
      <div className="min-h-full bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
          <h1 className="text-xl font-bold">Smart Trip &amp; Itinerary Planner</h1>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </header>
        <main className="p-4">
          <StateTestPanel />
        </main>
      </div>
    </TripProvider>
  );
}
