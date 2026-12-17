import { useReducer, useCallback, useEffect, useRef, useState } from 'react'
import { MESSAGE_DURATION } from '../constants'
import { formatNumber } from '../utils/formatNumber'
import reducer from '../reducer'
import { loadProgress, saveProgress } from '../utils/saveManager'
import { useSettings } from '../context/SettingsContext'
import { clearedStage } from '../utils/stages'

export function useGameState() {
  const [state, dispatch] = useReducer(reducer, undefined, loadProgress)
  const { settings } = useSettings()
  const [saveError, setSaveError] = useState('')
  const latest = useRef(state)

  const checkpoint = useCallback(() => {
    if (latest.current.loadFailed) return
    try {
      saveProgress(latest.current)
      setSaveError('')
    } catch (error) {
      console.error('Could not save progress:', error)
      setSaveError('Could not save. Export your progress from Settings.')
    }
  }, [])

  useEffect(() => {
    const previous = latest.current
    latest.current = state
    if (previous.mode !== state.mode || previous.tower !== state.tower ||
        (previous.lifetimeTaps !== state.lifetimeTaps && clearedStage('classic', state.lifetimeTaps)) ||
        previous.gadgets !== state.gadgets || previous.prestige !== state.prestige ||
        (previous.ticks !== state.ticks && state.ticks % settings.autoSaveInterval === 0)) {
      checkpoint()
    }
  }, [state, settings.autoSaveInterval, checkpoint])

  useEffect(() => {
    const saveWhenHidden = () => {
      if (document.hidden) checkpoint()
    }
    document.addEventListener('visibilitychange', saveWhenHidden)
    window.addEventListener('pagehide', checkpoint)
    return () => {
      document.removeEventListener('visibilitychange', saveWhenHidden)
      window.removeEventListener('pagehide', checkpoint)
    }
  }, [checkpoint])

  const getOreo = useCallback(() => {
    dispatch({ type: 'GET_OREO' })
  }, [])

  const buyGadget = useCallback((type) => {
    const { oreos, gadgets } = state
    const requestedGadgetIndex = gadgets.findIndex(gadget => gadget.type === type)
    const requestedGadget = gadgets[requestedGadgetIndex]

    if (!requestedGadget) return false

    const newGadgets = [...gadgets]
    const totalCost = requestedGadget.cost

    if (oreos >= totalCost) {
      newGadgets[requestedGadgetIndex] = {
        ...requestedGadget,
        count: requestedGadget.count + 1,
        cost: Math.ceil(totalCost * requestedGadget.inflation)
      }

      dispatch({ type: 'BUY_GADGET', totalCost, newGadgets })
      return true
    } else {
      const newMessage = {
        type: 'info',
        text: `Not enough oreos yet! you need ${formatNumber(Math.ceil(totalCost - oreos))} more!`,
        time: MESSAGE_DURATION,
        id: Date.now()
      }

      dispatch({ type: 'PUSH_MESSAGE', newMessage })
      return false
    }
  }, [state])

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: 'TICK' }), 1000)
    return () => clearInterval(timer)
  }, [])

  const prestige = useCallback((initialGadgets) => {
    dispatch({ 
      type: 'PRESTIGE',
      payload: { initialGadgets }
    })
  }, [dispatch])

  const buyPrestigeUpgrade = useCallback((upgrade) => {
    dispatch({
      type: 'BUY_PRESTIGE_UPGRADE',
      payload: { upgrade }
    })
  }, [dispatch])

  const collectGoldenOreo = useCallback((bonus) => {
    dispatch({
      type: 'COLLECT_GOLDEN_OREO',
      payload: { bonus }
    })
  }, [dispatch])

  const breakCombo = useCallback(() => {
    dispatch({ type: 'BREAK_COMBO' })
  }, [dispatch])

  return {
    state,
    saveError: state.loadFailed ? 'Save unreadable. Auto-save paused to protect it. Import a backup in Settings.' : saveError,
    actions: {
      setMode: mode => dispatch({ type: 'SET_MODE', mode }),
      importSave: state => dispatch({ type: 'IMPORT_SAVE', state }),
      dropLayer: offset => dispatch({ type: 'DROP_LAYER', offset }),
      retryStack: () => dispatch({ type: 'RETRY_STACK' }),
      getOreo,
      buyGadget,
      prestige,
      buyPrestigeUpgrade,
      collectGoldenOreo,
      breakCombo
    }
  }
}
