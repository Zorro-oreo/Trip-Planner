import { useEffect, useState } from 'react';
import TripProvider from './context/TripProvider.jsx';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import ItineraryBoard from './components/ItineraryBoard.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Toast from './components/Toast.jsx';
import { filtersToSearch, readFilters } from './utils/helpers.js';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [currency, setCurrency] = useState('EGP');
  const [showArchived, setShowArchived] = useState(false);
  const [filters, setFilters] = useState(() => readFilters(window.location.search));

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    return () => root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const search = filtersToSearch(filters);
    if (search === window.location.search) return;
    const url = window.location.pathname + search;
    const tagsChanged = readFilters(window.location.search).tags.join() !== filters.tags.join();
    if (tagsChanged) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
  }, [filters]);

  useEffect(() => {
    const onPopState = () => setFilters(readFilters(window.location.search));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <TripProvider>
      <div className="min-h-full bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
        <Toolbar
          showArchived={showArchived}
          onToggleArchived={() => setShowArchived((v) => !v)}
          filters={filters}
          onFiltersChange={setFilters}
        />
        <main className="p-4">
          <ErrorBoundary>
            <ItineraryBoard currency={currency} showArchived={showArchived} filters={filters} />
          </ErrorBoundary>
        </main>
        <Toast />
      </div>
    </TripProvider>
  );
}
