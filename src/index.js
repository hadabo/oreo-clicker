import React from 'react'
import { createRoot } from 'react-dom/client'
import Oreo from './Game'
import ErrorBoundary from './components/ErrorBoundary'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'

const container = document.getElementById('root')
const root = createRoot(container)
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <ThemeProvider>
        <ErrorBoundary><Oreo /></ErrorBoundary>
      </ThemeProvider>
    </SettingsProvider>
  </React.StrictMode>
)
