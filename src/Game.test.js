import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import Oreo from './Game'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import initialState from './initialState.json'
import crypto from './helpers/crypto'
import { loadProgress, importSave } from './utils/saveManager'

jest.mock('./hooks/useSound', () => ({ useSound: () => ({ playSound: jest.fn() }) }))

function renderGame() {
  return render(
    <SettingsProvider>
      <ThemeProvider><Oreo /></ThemeProvider>
    </SettingsProvider>
  )
}

const button = name => screen.getByRole('button', { name })

beforeEach(() => localStorage.clear())
afterEach(() => jest.restoreAllMocks())

test('Classic clicks and a timed drop share a balance and the tower survives switching and reload', async () => {
  let frame
  jest.spyOn(performance, 'now').mockReturnValue(0)
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frame = callback
    return 1
  })
  const game = renderGame()
  await screen.findByRole('button', { name: /Buy pointer/ })
  expect(screen.getByText('0 Oreos')).toBeInTheDocument()
  expect(screen.getByText('0.00 per second')).toBeInTheDocument()
  fireEvent.click(button('Click to earn Oreo cookies'))
  expect(screen.getByText('1 Oreo')).toBeInTheDocument()
  fireEvent.click(button('Stack 3D'))
  fireEvent.click(button('Start stacking'))
  act(() => frame(950))
  fireEvent.click(button('Drop wafer'))
  expect(screen.getByText('Perfect! +3 Oreos')).toBeInTheDocument()
  fireEvent.click(button('Classic'))
  expect(screen.getByText('4 Oreos')).toBeInTheDocument()
  fireEvent.click(button('Stack 3D'))
  expect(button('Resume')).toBeInTheDocument()
  game.unmount()
  renderGame()
  expect(button('Resume')).toBeInTheDocument()
  expect(screen.getByText('4 Oreos')).toBeInTheDocument()
  expect(loadProgress().tower.height).toBe(1)
})

test('restores the original Pages save, adds missing gadgets and keeps production running in Stack', async () => {
  const legacy = { ...initialState, oreos: 10.95, gadgets: initialState.gadgets.slice(0, 3) }
  localStorage.setItem('progrees', crypto('encrypt', JSON.stringify(legacy)))
  renderGame()
  fireEvent.click(await screen.findByRole('button', { name: /Buy pointer/ }))
  expect(button(/Buy portal/)).toBeInTheDocument()
  fireEvent.click(button('Stack 3D'))
  expect(screen.getByText('0.10 per second')).toBeInTheDocument()
  expect(loadProgress().oreos).toBeCloseTo(0.95)
  await screen.findByText('1 Oreo', {}, { timeout: 2000 })
  fireEvent.click(button('Classic'))
  expect(loadProgress().gadgets[0].count).toBe(1)
})

test('rejects an invalid backup instead of replacing existing progress', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  await expect(importSave(new File(['{}'], 'broken.json'))).rejects.toThrow('Invalid save')
})

test('Classic stage pays immediately, survives reload and charges a power tap', async () => {
  const game = renderGame()
  await screen.findByRole('button', { name: /Buy pointer/ })
  const tap = button('Click to earn Oreo cookies')
  for (let i = 0; i < 10; i++) fireEvent.click(tap)
  expect(screen.getByText('First batch cleared! +10 Oreos')).toBeInTheDocument()
  expect(loadProgress().oreos).toBe(25)
  game.unmount()
  renderGame()
  expect(screen.getByText('Stage 2 · Cream valley')).toBeInTheDocument()
  const nextTap = button('Click to earn Oreo cookies')
  for (let i = 0; i < 9; i++) fireEvent.click(nextTap)
  expect(screen.getByText('Power tap ready · ×2')).toBeInTheDocument()
  fireEvent.click(nextTap)
  expect(screen.getByText('58 Oreos')).toBeInTheDocument()
  fireEvent.click(button('Progress'))
  expect(screen.getByText('Classic stages · 1/6')).toBeInTheDocument()
  expect(await screen.findByText('Combo Starter')).toBeInTheDocument()
})
