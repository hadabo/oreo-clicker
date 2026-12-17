import { STORAGE_KEY } from '../constants'
import { encodeSave, decodeSave } from '../helpers/crypto'
import { sanitizeGameState, validateGameState } from './validation'
import initialState from '../initialState.json'
import { newTower } from '../modes/stack/tower'

function restore(data) {
  const parsed = typeof data === 'string' ? JSON.parse(data) : data
  if (!validateGameState(parsed)) throw new Error('Invalid game data')
  const state = sanitizeGameState(parsed, initialState)
  // Earlier releases only had three gadgets. Keep owned quantities and inflated prices.
  state.gadgets = initialState.gadgets.map(gadget => {
    const saved = state.gadgets.find(item => item.type === gadget.type)
    return saved ? { ...gadget, count: saved.count, cost: saved.cost } : gadget
  })
  return state
}

export function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('progrees')
    if (saved) return restore(decodeSave(saved))
  } catch (error) {
    console.error('Failed to load save data:', error)
    return { ...initialState, tower: newTower(), loadFailed: true }
  }
  return { ...initialState, tower: newTower() }
}

export function saveProgress(state) {
  const data = JSON.stringify({ ...state, messages: [] })
  localStorage.setItem(STORAGE_KEY, encodeSave(data))
}

export function exportSave(state) {
  try {
    const prettyJson = JSON.stringify({ ...state, messages: [], loadFailed: undefined }, null, 2)
    
    const blob = new Blob([prettyJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T').join('_')
    link.href = url
    link.download = `oreo-clicker-save_${timestamp}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    return true
  } catch (error) {
    console.error('Export failed:', error)
    throw new Error('Failed to export save data', { cause: error })
  }
}

export function importSave(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (event) => {
      try {
        resolve(restore(event.target.result))
      } catch (error) {
        console.error('Import failed:', error)
        reject(new Error('Invalid save file format. Please check the file and try again.'))
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}
