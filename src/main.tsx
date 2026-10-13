import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'tachyons/css/tachyons.min.css';
import 'virtual:uno.css';
import './index.css';
import App from './App.tsx';
import { TrainerProvider } from './state/trainer.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <TrainerProvider>
        <App />
      </TrainerProvider>
    </ErrorBoundary>
  </StrictMode>,
);
