import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSound } from '../../hooks/useSound'
import { sweep } from './tower'
import './stack.css'

function Wafer({ layer, top, level }) {
  const style = {
    width: `${layer.width}em`,
    height: `${layer.depth}em`,
    left: `${layer.x - top.x - top.width / 2}em`,
    top: `${layer.y - top.y - top.depth / 2}em`,
    transform: `translateZ(${level * 14}em)`,
  }
  return (
    <span className="wafer" style={style}>
      <span className="wafer-face" />
      <span className="wafer-front" />
      <span className="wafer-side" />
    </span>
  )
}

export default function Stack({ tower, onDrop, onRetry, pauseRequested }) {
  const { height, layers, best, over, reward } = tower
  const top = layers[layers.length - 1]
  const perfect = height > 0 && reward >= height * 3
  const edge = height % 2 ? top.depth : top.width
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const slider = useRef(null)
  const marker = useRef(null)
  const elapsed = useRef(0)
  const offset = useRef(0)
  const previous = useRef(tower)
  const { playSound } = useSound()

  const pause = () => {
    setRunning(false)
    setPaused(true)
  }

  useEffect(() => {
    if (!running) return
    if (pauseRequested) pause()
    document.addEventListener('visibilitychange', pause)
    return () => document.removeEventListener('visibilitychange', pause)
  }, [running, pauseRequested])

  useLayoutEffect(() => {
    if (tower === previous.current) return
    previous.current = tower
    elapsed.current = 0
    if (over) {
      setRunning(false)
      playSound('error')
    } else if (reward) playSound(perfect ? 'purchase' : 'click')
  }, [tower, perfect, over, reward, playSound])

  useLayoutEffect(() => {
    if (over) return
    let frame
    let last = performance.now()
    const move = now => {
      elapsed.current += Math.max(0, now - last)
      last = now
      offset.current = sweep(tower, elapsed.current)
      slider.current.style.transform = `translate${height % 2 ? 'Y' : 'X'}(${offset.current}em)`
      marker.current.style.transform = `translateX(${offset.current * 0.86}px)`
      if (running) frame = requestAnimationFrame(move)
    }
    move(last)
    return () => cancelAnimationFrame(frame)
  }, [running, tower, height, over])

  const play = () => {
    if (over) onRetry()
    if (running) onDrop(offset.current)
    else setRunning(true)
  }

  const label = over ? 'Play again' : running ? 'Drop wafer' : height || paused ? 'Resume' : 'Start stacking'
  return (
    <div className="stack">
      <div className="stack-score">
        <span>Height <b>{height}</b></span>
        <span>Best <b>{best}</b></span>
        {running && <button onClick={pause}>Pause</button>}
      </div>
      <button className="stack-play" onClick={play} aria-label={label} aria-describedby="stack-help">
        <span className="stage" aria-hidden="true">
          <span className="world">
            {layers.map((layer, i) => (
              <Wafer key={height - layers.length + i} layer={layer} top={top} level={i - layers.length + 1} />
            ))}
            {!over && (
              <span ref={slider} className="slider">
                <Wafer layer={top} top={top} level={1} />
              </span>
            )}
          </span>
        </span>
        {!over && <span className="aim" aria-hidden="true" style={{ '--zone': `${(edge - 0.5) * 1.72}px` }}>
          <span ref={marker} />
        </span>}
        <span className="stack-result" key={`${height}-${over}`} aria-live="polite">
          {over ? `Missed! ${height} stacked` : running && reward > 0 &&
            `${perfect ? 'Perfect! ' : ''}+${reward} ${reward === 1 ? 'Oreo' : 'Oreos'}`}
        </span>
        <span className="stack-action">{label}</span>
      </button>
      <p id="stack-help">{over ? 'Your Oreos are safe. Try for a new best!' :
        'Land in teal. Hit gold for 3× and edge repair.'}</p>
    </div>
  )
}
