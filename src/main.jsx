import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { worker } from './mocks/browser.js';
import './index.css';

worker.start({ onUnhandledRequest: 'bypass', quiet: true }).finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
