import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export default function InstallGame({ onOpenChange }) {
  const dialog = useRef(null)
  const [prompt, setPrompt] = useState(null)
  const [installed, setInstalled] = useState(() =>
    window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone)
  const [status, setStatus] = useState('Preparing offline play…')

  useEffect(() => {
    const offer = event => {
      event.preventDefault()
      setPrompt(event)
    }
    const installed = () => {
      setInstalled(true)
      setPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', offer)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  useEffect(() => {
    const unavailable = 'Offline play unavailable. Check your connection and browser storage, then reload.'
    if (!('serviceWorker' in navigator)) {
      setStatus(unavailable)
      return
    }
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`)
      .then(registration => {
        const worker = registration.installing
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'redundant' && !registration.active) setStatus(unavailable)
        })
        return navigator.serviceWorker.ready
      })
      .then(() => setStatus('Ready to play offline in this browser.'))
      .catch(error => {
        console.error('Offline setup failed:', error)
        setStatus(unavailable)
      })
  }, [])

  const install = async () => {
    setPrompt(null)
    try {
      await prompt.prompt()
    } catch (error) {
      console.error('Install prompt failed:', error)
      setStatus('Could not open the installer. Try the browser menu.')
    }
  }

  return (
    <>
      <button className="install-toggle" aria-label={installed ? 'Offline status' : 'Install game'} title={installed ? 'Offline status' : 'Install game'}
        onClick={() => {
          onOpenChange(true)
          dialog.current.showModal()
        }}>
        <Icon name={installed ? 'check' : 'install'} /><span>{installed ? 'Installed' : 'Install'}</span>
      </button>
      <dialog ref={dialog} className="settings-panel install-panel" aria-label="Play offline"
        onClose={() => onOpenChange(false)}>
        <div className="settings-header">
          <h3>Play offline</h3>
          <button className="settings-close" aria-label="Close install" onClick={() => dialog.current.close()}>✕</button>
        </div>
        <div className="settings-section">
          <h4>{installed ? 'Installed game' : 'Install on this device'}</h4>
          <p role="status">{status}</p>
          {!installed && (prompt
            ? <button className="settings-button" onClick={install}><Icon name="install" /> Install app</button>
            : <>
              <p><b>Chrome or Edge:</b> Open the browser menu and choose Install app or Add to Home screen.</p>
              <p><b>iPhone or iPad:</b> Open in Safari → Share → Add to Home Screen. Enable Open as Web App if offered.</p>
              <p><b>Mac Safari:</b> Choose File → Add to Dock.</p>
            </>)}
          {!installed && <p>Open the installed game online once. Use Settings → Export to back up your progress before switching browsers.</p>}
        </div>
      </dialog>
    </>
  )
}
