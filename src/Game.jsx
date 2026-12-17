import { useEffect, useState } from 'react'
import Header from './components/Header'
import Notifications from './components/Notifications'
import ErrorBoundary from './components/ErrorBoundary'
import Settings from './components/Settings'
import DownloadGame from './components/DownloadGame'
import ProgressIndicator from './components/ProgressIndicator'
import { StageMeter, StageMap } from './components/Stages'
import Icon from './components/Icon'
import PrestigeButton from './components/PrestigeButton'
import PrestigeShop from './components/PrestigeShop'
import GoldenOreo from './components/GoldenOreo'
import { LazyGadgetsList, LazyTrophies, LazyStats } from './components/LazyLoadedComponents'
import Classic from './modes/classic/Classic'
import Stack from './modes/stack/Stack'
import { useGameState, useAnnouncement, useAchievements, useSound, useSettings } from './hooks'
import initialState from './initialState.json'
import { clickValue } from './reducer'
import { formatNumber, formatSpeed } from './utils/formatNumber'
import './assets/style/game.css'
import './assets/style/shop.css'

function Oreo() {
  const { state, actions, saveError } = useGameState()
  const { oreos, speed, gadgets, messages, mode, combo, tower } = state
  const { settings } = useSettings()
  const { playSound } = useSound()
  const announce = useAnnouncement()
  const { unlockedAchievements } = useAchievements(state, () => playSound('achievement'))
  const [panel, setPanel] = useState('Shop')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const balance = Math.floor(oreos)

  const selectMode = mode => {
    actions.setMode(mode)
    if (window.scrollY > 0) window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (oreos === 1) announce('You earned your first Oreo!')
    else if (oreos > 0 && oreos % 100 === 0) announce(`You now have ${oreos} Oreos!`)
  }, [oreos, announce])

  const { breakCombo } = actions
  useEffect(() => {
    if (!combo) return
    const timer = setTimeout(breakCombo, 1000)
    return () => clearTimeout(timer)
  }, [combo, breakCombo])

  const buyGadget = type => {
    const success = actions.buyGadget(type)
    playSound(success ? 'purchase' : 'error')
    announce(success ? `Purchased ${type}!` : 'Not enough Oreos!')
  }

  const prestige = () => {
    actions.prestige(initialState.gadgets)
    playSound('achievement')
    announce('Prestige complete! Enjoy your multiplier boost.')
  }

  return (
    <div className={`oreo-clicker ${settings.animationsEnabled ? '' : 'animations-disabled'}`}>
      <header className="top-bar">
        <Header />
        <div className="switch modes" role="group" aria-label="Game mode">
          <button aria-pressed={mode === 'classic'} onClick={() => selectMode('classic')}>
            <Icon name="cookie" />
            Classic
          </button>
          <button aria-pressed={mode === 'stack'} onClick={() => selectMode('stack')}>
            <Icon name="stack" />
            Stack 3D
          </button>
        </div>
        <div className="game-tools">
          {import.meta.env.PROD && import.meta.env.MODE !== 'portable' && <DownloadGame onOpenChange={setSettingsOpen} />}
          <Settings state={state} onImportSave={actions.importSave} onOpenChange={setSettingsOpen} />
        </div>
      </header>
      {saveError && <div role="alert">{saveError}</div>}
      <main className="oreo-bg">
        <section className={`playfield play-${mode}`} aria-label="Play">
          <StageMeter state={state} />
          <div className="balance">
            <div className="oreos-counter">{formatNumber(balance)} {balance === 1 ? 'Oreo' : 'Oreos'}</div>
            <div className="oreo-speed">{formatSpeed(speed)} per second</div>
          </div>
          <ErrorBoundary key={mode}>
            {mode === 'classic' ? (
              <Classic combo={combo} taps={state.lifetimeTaps ?? state.clicks} value={clickValue(state)} onClick={() => {
                actions.getOreo()
                playSound('click')
              }} />
            ) : (
              <Stack tower={tower} onDrop={actions.dropLayer} onRetry={actions.retryStack}
                settingsOpen={settingsOpen} />
            )}
          </ErrorBoundary>
          <PrestigeButton state={state} onPrestige={prestige} />
        </section>
        <aside className="shop-container" aria-label="Collection">
          <div className="switch panels" role="group" aria-label="Collection views">
            {['Shop', 'Progress', 'Stats'].map(name => (
              <button key={name} aria-pressed={panel === name} onClick={() => setPanel(name)}>
                {name}
              </button>
            ))}
          </div>
          <div className="panel" key={panel}>
            <ErrorBoundary>
              {panel === 'Shop' && (
                <>
                  <PrestigeShop prestige={state.prestige} prestigeUpgrades={state.prestigeUpgrades}
                    onPurchase={upgrade => {
                      actions.buyPrestigeUpgrade(upgrade)
                      playSound('achievement')
                      announce(`Purchased ${upgrade.name}!`)
                    }} />
                  <LazyGadgetsList buyGadget={buyGadget} gadgets={gadgets} oreos={oreos} />
                </>
              )}
              {panel === 'Progress' && (
                <>
                  <StageMap state={state} />
                  <h2>Next trophy</h2>
                  <ProgressIndicator state={state} unlockedAchievements={unlockedAchievements} />
                  <LazyTrophies unlockedAchievements={unlockedAchievements} />
                </>
              )}
              {panel === 'Stats' && <LazyStats state={state} />}
            </ErrorBoundary>
          </div>
        </aside>
      </main>
      <GoldenOreo state={state} onCollect={bonus => {
        actions.collectGoldenOreo(bonus)
        playSound('achievement')
        announce(`Golden Oreo collected! +${bonus} Oreos!`)
      }} />
      <Notifications messages={messages} />
    </div>
  )
}

export default Oreo
