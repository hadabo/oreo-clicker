import { useEffect, useState, useSyncExternalStore } from 'react'
import Header from './components/Header'
import Notifications from './components/Notifications'
import ErrorBoundary from './components/ErrorBoundary'
import Settings from './components/Settings'
import InstallGame from './components/InstallGame'
import ProgressIndicator from './components/ProgressIndicator'
import { StageMeter, StageMap } from './components/Stages'
import Icon from './components/Icon'
import Prestige from './components/Prestige'
import { getPrestigeInfo } from './utils/prestige'
import { BOOST_CHARGES, BOOST_DURATION } from './constants'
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

const phone = window.matchMedia('(max-width: 760px), (max-height: 500px)')
function subscribeToPhoneLayout(notify) {
  phone.addEventListener('change', notify)
  return () => phone.removeEventListener('change', notify)
}
const views = { Play: 'play', Shop: 'shop', Progress: 'flag', Stats: 'stats' }

function BoostMeter({ mode, boostCharge, boostLeft }) {
  const active = boostLeft > 0
  const count = active ? boostLeft : boostCharge
  const max = active ? BOOST_DURATION : BOOST_CHARGES
  return (
    <div className={`boost-meter${active ? ' boosted' : ''}`}>
      <Icon name="bolt" />
      <span className="boost-pips" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => <i key={i} className={i < count ? 'lit' : ''} />)}
      </span>
      {active ? `Double Oreos · ${count} left` :
        `${count}/${max} ${mode === 'classic' ? 'power taps' : 'perfect drops'} for ×2`}
    </div>
  )
}

function Oreo() {
  const { state, actions, saveError } = useGameState()
  const { oreos, speed, gadgets, messages, mode, combo, tower } = state
  const { settings } = useSettings()
  const { playSound } = useSound()
  const announce = useAnnouncement()
  const { unlockedAchievements } = useAchievements(state, () => playSound('achievement'))
  const mobile = useSyncExternalStore(subscribeToPhoneLayout, () => phone.matches)
  const [view, setView] = useState('Play')
  const panel = !mobile && view === 'Play' ? 'Shop' : view
  const playing = !mobile || panel === 'Play'
  const [dialogOpen, setDialogOpen] = useState(false)
  const balance = Math.floor(oreos)
  const prestigeInfo = getPrestigeInfo(state)

  const selectMode = mode => {
    actions.setMode(mode)
    if (mobile) setView('Play')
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
    setDialogOpen(false)
    setView('Shop')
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
          {import.meta.env.PROD && <InstallGame onOpenChange={setDialogOpen} />}
          <Settings state={state} onImportSave={actions.importSave} onOpenChange={setDialogOpen} />
        </div>
      </header>
      {saveError && <div role="alert">{saveError}</div>}
      <main className="oreo-bg">
        <section className={`playfield play-${mode}`} aria-label="Play" hidden={!playing}>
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
                pauseRequested={dialogOpen || !playing} />
            )}
          </ErrorBoundary>
          <BoostMeter mode={mode} boostLeft={state.boostLeft} boostCharge={state.boostCharge} />
        </section>
        <aside className="shop-container" aria-label="Collection">
          <div className="switch panels" role="group" aria-label="Collection views">
            {Object.entries(views).filter(([name]) => mobile || name !== 'Play').map(([name, icon]) => (
              <button key={name} aria-label={name} aria-pressed={panel === name} onClick={() => setView(name)}
                aria-describedby={name === 'Progress' && prestigeInfo.newPoints > 0 ? 'prestige-ready' : undefined}>
                {mobile && <Icon name={icon} />}
                {name}
                {name === 'Progress' && prestigeInfo.newPoints > 0 &&
                  <span id="prestige-ready" className="prestige-ready" role="img" aria-label="Prestige available"><Icon name="star" /></span>}
              </button>
            ))}
          </div>
          {panel !== 'Play' && <div className="panel" key={panel}>
            {mobile && <div className="wallet"><Icon name="cookie" /> {formatNumber(balance)} Oreos <small>+{formatSpeed(speed)} / sec</small></div>}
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
                  <Prestige info={prestigeInfo} balance={oreos} onPrestige={prestige} onOpenChange={setDialogOpen} />
                  <StageMap state={state} />
                  <h2>Next trophy</h2>
                  <ProgressIndicator state={state} unlockedAchievements={unlockedAchievements} />
                  <LazyTrophies unlockedAchievements={unlockedAchievements} />
                </>
              )}
              {panel === 'Stats' && <LazyStats state={state} />}
            </ErrorBoundary>
          </div>}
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
