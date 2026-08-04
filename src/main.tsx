import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// --- Diagnostic: show any crash directly on-screen (no devtools/cable needed) ---
function showFatalError(title: string, err: unknown) {
  const root = document.getElementById('root');
  if (!root) return;
  const message = err instanceof Error ? (err.stack || err.message) : String(err);
  root.innerHTML = `
    <div style="direction:ltr; text-align:left; padding:16px; font-family:monospace; font-size:12px; color:#111; background:#fff; white-space:pre-wrap; word-break:break-word;">
      <h2 style="color:#c00; font-size:14px;">${title}</h2>
      <pre>${message.replace(/</g, '&lt;')}</pre>
    </div>
  `;
}

window.addEventListener('error', (e) => {
  showFatalError('window.onerror', e.error || e.message);
});

window.addEventListener('unhandledrejection', (e) => {
  showFatalError('Unhandled Promise Rejection', e.reason);
});

try {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (err) {
  showFatalError('Render crashed', err);
}
