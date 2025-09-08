import React from 'react'
import ReactDOM from 'react-dom/client'
import { HeroUIProvider, ToastProvider } from "@heroui/react"
import { BrowserRouter as Router } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext.tsx'
import { seedInitialData } from './utils/dataManager.ts'
import App from './App.tsx'
import './index.css'

// Initialize data on app start
seedInitialData();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HeroUIProvider>
      <ToastProvider />
      <AuthProvider>
        <Router>
          <App />
        </Router>
      </AuthProvider>
    </HeroUIProvider>
  </React.StrictMode>,
)
