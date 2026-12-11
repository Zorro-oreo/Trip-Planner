import { useEffect, useState } from 'react';
import TripProvider from './context/TripProvider.jsx';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import ItineraryBoard from './components/ItineraryBoard.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [currency, setCurrency] = useState('EGP');
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    return () => root.classList.remove('dark');
  }, [theme]);

  return (
    <TripProvider>
      <div className="min-h-full bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
        <Toolbar showArchived={showArchived} onToggleArchived={() => setShowArchived((v) => !v)} />
        <main className="p-4">
          <ErrorBoundary>
            <ItineraryBoard currency={currency} showArchived={showArchived} />
          </ErrorBoundary>
        </main>
        <Toast />
      </div>
    </TripProvider>
  );
}
