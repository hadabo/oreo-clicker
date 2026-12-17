import React, { useState, useRef } from 'react'
import { useSettings } from '../context/SettingsContext'
import { useTheme } from '../context/ThemeContext'
import { exportSave, importSave } from '../utils/saveManager'
import '../assets/style/settings.css'

function Settings({ state, onImportSave, onOpenChange }) {
  const { settings, updateSetting, resetSettings } = useSettings()
  const { currentTheme, themes, changeTheme } = useTheme()
  const [message, announce] = useState('')
  const dialog = useRef(null)
  const fileInputRef = useRef(null)

  const handleExportSave = () => {
    try {
      exportSave(state)
      announce('Save exported successfully!')
    } catch (error) {
      announce('Failed to export: ' + error.message)
      console.error('Export error:', error)
    }
  }

  const handleImportSave = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    try {
      onImportSave(await importSave(file))
      announce('Save imported!')
    } catch (error) {
      announce('Import failed: ' + error.message)
      console.error('Import error:', error)
    }
    
    // Reset file input
    event.target.value = ''
  }

  return (
    <>
      <button 
        className="settings-toggle"
        onClick={() => {
          announce('')
          onOpenChange(true)
          dialog.current.showModal()
        }}
        aria-label="Open settings"
        title="Settings"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h4m6 0h8M3 17h9m6 0h3" />
          <circle cx="10" cy="7" r="3" /><circle cx="15" cy="17" r="3" />
        </svg>
      </button>
    <dialog ref={dialog} className="settings-panel" aria-label="Game Settings"
      onClose={() => onOpenChange(false)}>
      <div className="settings-header">
        <h3>⚙️ Settings</h3>
        <button 
          className="settings-close"
          onClick={() => dialog.current.close()}
          aria-label="Close settings"
        >
          ✕
        </button>
      </div>
      
      <div className="settings-content">
        {/* Theme Selector */}
        <div className="settings-section">
          <h4>🎨 Appearance</h4>
          <div className="theme-options">
            {Object.entries(themes).map(([key, theme]) => (
              <button
                key={key}
                className={`theme-option ${currentTheme === key ? 'active' : ''}`}
                onClick={() => changeTheme(key)}
                aria-pressed={currentTheme === key}
                aria-label={`Select ${theme.name} theme`}
              >
                <div className="theme-preview">
                  <div 
                    className="theme-preview-color" 
                    style={{ backgroundColor: theme.primary }}
                    aria-hidden="true"
                  />
                  <div 
                    className="theme-preview-color" 
                    style={{ backgroundColor: theme.secondary }}
                    aria-hidden="true"
                  />
                  <div 
                    className="theme-preview-color" 
                    style={{ backgroundColor: theme.accent }}
                    aria-hidden="true"
                  />
                </div>
                <div className="theme-name">{theme.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Game Settings */}
        <div className="settings-section">
          <h4>🎮 Gameplay</h4>
          
          <div className="toggle-option">
            <label htmlFor="sound-toggle">
              <span className="toggle-icon">🔊</span>
              <span className="toggle-label">Sound Effects</span>
            </label>
            <button
              id="sound-toggle"
              className={`toggle-button ${settings.soundEnabled ? 'active' : ''}`}
              onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
              aria-label={`Sound effects ${settings.soundEnabled ? 'enabled' : 'disabled'}`}
              role="switch"
              aria-checked={settings.soundEnabled}
            >
              <span className="toggle-slider"></span>
            </button>
          </div>

          <div className="toggle-option">
            <label htmlFor="animation-toggle">
              <span className="toggle-icon">✨</span>
              <span className="toggle-label">Visual Effects</span>
            </label>
            <button
              id="animation-toggle"
              className={`toggle-button ${settings.animationsEnabled ? 'active' : ''}`}
              onClick={() => updateSetting('animationsEnabled', !settings.animationsEnabled)}
              aria-label={`Visual effects ${settings.animationsEnabled ? 'enabled' : 'disabled'}`}
              role="switch"
              aria-checked={settings.animationsEnabled}
            >
              <span className="toggle-slider"></span>
            </button>
          </div>

          <div className="settings-input-group">
            <label htmlFor="autosave-interval">
              <span className="toggle-icon">💾</span>
              <span className="toggle-label">Auto-save (seconds)</span>
            </label>
            <input
              id="autosave-interval"
              type="number"
              min="5"
              max="60"
              key={settings.autoSaveInterval}
              defaultValue={settings.autoSaveInterval}
              onBlur={({ target }) => {
                const seconds = Math.round(target.valueAsNumber) || settings.autoSaveInterval
                target.value = Math.min(60, Math.max(5, seconds))
                updateSetting('autoSaveInterval', target.valueAsNumber)
              }}
              className="number-input"
            />
          </div>
        </div>

        {/* Save Management */}
        <div className="settings-section">
          <h4>💾 Save Management</h4>
          <div className="button-group">
            <button className="settings-button export" onClick={handleExportSave}>
              <span>📥</span> Export
            </button>
            
            <button className="settings-button import" onClick={() => fileInputRef.current?.click()}>
              <span>📤</span> Import
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportSave}
              style={{ display: 'none' }}
              aria-label="Import save file"
            />
          </div>
          <div role="status">{message}</div>
        </div>

        {/* Reset */}
        <div className="settings-section">
          <button className="settings-button reset" onClick={resetSettings}>
            🔄 Reset Settings
          </button>
        </div>
      </div>
    </dialog>
    </>
  )
}

export default React.memo(Settings)
