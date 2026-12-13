import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

import('./mocks/browser.js')
  .then(({ worker }) => worker.start({ onUnhandledRequest: 'bypass', quiet: true }))
  .finally(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
