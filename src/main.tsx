import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router } from 'react-router-dom';
import GlobalErrorBoundary from './components/common/GlobalErrorBoundary.tsx';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <Router>
        <GlobalErrorBoundary>
          <App />
        </GlobalErrorBoundary>
      </Router>
    </HelmetProvider>
  </StrictMode>,
);
