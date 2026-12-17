import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export default function DownloadGame({ onOpenChange }) {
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
    const unavailable = 'Offline caching unavailable. Download the file instead.'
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
      <button className="download-toggle" aria-label="Download game" title="Download game"
        onClick={() => {
          onOpenChange(true)
          dialog.current.showModal()
        }}>
        <Icon name="export" /><span>Download</span>
      </button>
      <dialog ref={dialog} className="settings-panel download-panel" aria-label="Play offline"
        onClose={() => onOpenChange(false)}>
        <div className="settings-header">
          <h3>Play offline</h3>
          <button className="settings-close" aria-label="Close download" onClick={() => dialog.current.close()}>✕</button>
        </div>
        <div className="settings-section">
          <h4>{installed ? 'Installed game' : 'Install on this device'}</h4>
          <p role="status">{status}</p>
          {!installed && (prompt
            ? <button className="settings-button" onClick={install}>Install game</button>
            : <p>Look for <b>Install app</b> in the browser menu. On iPhone or iPad, use Safari → Share → Add to Home Screen.</p>)}
        </div>
        <div className="settings-section">
          <h4>Keep a portable copy</h4>
          <p>Open the downloaded file in a desktop browser. It has its own save. Use Settings → Export and Import to move progress.</p>
          <a className="settings-button" href={`${import.meta.env.BASE_URL}oreo-clicker.html`} download="oreo-clicker.html">
            <Icon name="export" /> Download game (.html)
          </a>
        </div>
      </dialog>
    </>
  )
}
