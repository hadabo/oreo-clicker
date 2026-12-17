import { vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import Oreo from './Game'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import { loadProgress, saveProgress, importSave } from './utils/saveManager'

vi.mock('./hooks/useSound', () => ({ useSound: () => ({ playSound: vi.fn() }) }))

function renderGame() {
  return render(
    <SettingsProvider>
      <ThemeProvider><Oreo /></ThemeProvider>
    </SettingsProvider>
  )
}

const button = name => screen.getByRole('button', { name })

beforeEach(() => localStorage.clear())

test('Classic clicks and a timed drop share a balance and the tower survives switching and reload', async () => {
  let frame
  vi.spyOn(performance, 'now').mockReturnValue(0)
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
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

// Synthetic saves generated with the old codecs, independent of the current writer.
test.each([
  ['progrees', '91124a35ed9fce46ab42491bd50dbe5a03934164f7ee8ae91ec452202bdd100ar8rxPAuQt1Ah8Qve39K/oyc84rSQsL75iEAMVHhwDT632b55tg+PuPDmAXpWigvLjnbrZpUUxsJIkWE3kG/NYTGdcm6yGfJ1TluNx7eM4OPYqIXnsyrVakkxcxk/N4f+wL+vH6jziO6sxJrk9ESBXUg4wjypak7VUDpCyrwuxT0=c05713ebb7363459b2311cc43decc9dfe8a78ec4ed781fb0256c051fd95d5bf7'],
  ['progress', 'eb7ab43a3207c5b31fe7d50c7ff9a8fef62dda9173ee24867911b15f4477ed90fPVx8Kypig6mNCkV1lHw+RA+/zJqulKkAsMJzCar72r5QXL7No9eUtXg4Sq0IVD5g1ra3IcYs79J/KdPIFz60esImkPL3nu0ZvJCC4r4sPy9NIUEbEQ7TfzKgvfvejrg7uKhefRDy0GnDHgrc/SemFMLADiY4mwY0nAojQe43fo=39058398ff935a806c474d508b652fe3a6cccadf87cad676a99075cf26de1160'],
])('restores %s, adds missing gadgets and keeps production running in Stack', async (key, save) => {
  localStorage.setItem(key, save)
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
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await expect(importSave(new File(['{}'], 'broken.json'))).rejects.toThrow('Invalid save')
})

test('backgrounding the app saves taps and boost charge before the next timed save', () => {
  saveProgress({ ...loadProgress(), clicks: 19 })
  renderGame()
  fireEvent.click(button('Click to earn Oreo cookies'))
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  fireEvent(document, new Event('visibilitychange'))
  expect(loadProgress()).toMatchObject({ clicks: 20, boostCharge: 1 })
})

test('the prestige star disappears after claiming and stays gone after spending and reloading', async () => {
  saveProgress({ ...loadProgress(), oreos: 1000000 })
  const game = renderGame()
  expect(screen.getByLabelText('Prestige available')).toBeInTheDocument()
  fireEvent.click(button('Progress'))
  fireEvent.click(button(/Prestige available/))
  fireEvent.click(button('Prestige!'))
  expect(screen.queryByLabelText('Prestige available')).not.toBeInTheDocument()
  fireEvent.click(button(/Enhanced Clicks/))
  game.unmount()
  renderGame()
  fireEvent.click(button('Progress'))
  expect(screen.queryByRole('button', { name: /Prestige available/ })).not.toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Next prestige' }).max).toBe(3000000)
  expect(await screen.findByText('Permanent Power')).toBeInTheDocument()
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
  expect(screen.getByText('Classic stages · 1 cleared')).toBeInTheDocument()
  expect(await screen.findByText('Combo Starter')).toBeInTheDocument()
})

test('a returning player can clear an endless stage and resume with a fresh meter and a bounded map', () => {
  saveProgress({ ...loadProgress(), lifetimeTaps: 1299 })
  const game = renderGame()
  expect(screen.getByText('Power tap ready · ×10')).toBeInTheDocument()
  fireEvent.click(button('Click to earn Oreo cookies'))
  expect(loadProgress()).toMatchObject({ lifetimeTaps: 1300, oreos: 2010 })
  game.unmount()
  renderGame()
  expect(screen.getByText('Stage 11 · Vanilla sky 2')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Vanilla sky 2' }).value).toBe(0)
  expect(screen.getByText('Power tap in 20')).toBeInTheDocument()
  fireEvent.click(button('Progress'))
  expect(screen.getByText('Classic stages · 10 cleared')).toBeInTheDocument()
  expect(screen.getByText('Vanilla sky 2').closest('ol').children).toHaveLength(6)
})
