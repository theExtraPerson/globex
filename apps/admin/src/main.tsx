/**
 * Admin Application Entry Point
 * Setup providers and mount React app
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { HeroUIProvider } from '@heroui/react';
import { AdminProvider } from './contexts/AdminContext';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HeroUIProvider>
      <AdminProvider>
        <App />
      </AdminProvider>
    </HeroUIProvider>
  </React.StrictMode>,
);
