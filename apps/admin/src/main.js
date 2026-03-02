import { jsx as _jsx } from "react/jsx-runtime";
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
ReactDOM.createRoot(document.getElementById('root')).render(_jsx(React.StrictMode, { children: _jsx(HeroUIProvider, { children: _jsx(AdminProvider, { children: _jsx(App, {}) }) }) }));
