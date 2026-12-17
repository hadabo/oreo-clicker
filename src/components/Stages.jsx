import { stageAt, stageIndex, stageScore } from '../utils/stages'
import { formatNumber } from '../utils/formatNumber'
import Icon from './Icon'

export function StageMeter({ state }) {
  const { mode, tower } = state
  const score = mode === 'stack' ? tower.height : stageScore(state)
  const index = stageIndex(mode, score)
  const stage = stageAt(index)
  const start = index ? stageAt(index - 1)[mode] : 0
  const replay = stageScore(state) >= stage[mode]
  const perk = mode === 'stack' && stage.repair
    ? `Clear to repair both edges by up to ${stage.repair}`
    : stage.rush && 'Power taps every 10 taps'

  return (
    <div className="stage-meter" key={index}>
      <div className="stage-title">
        <Icon name={stage.rush ? 'bolt' : 'flag'} />
        <strong>Stage {index + 1} · {stage.name}</strong>
        <span>{replay ? 'Replay' : `+${formatNumber(stage.bonus)} Oreos`}</span>
      </div>
      <div className="stage-track">
        <progress value={score - start} max={stage[mode] - start} aria-label={stage.name} />
        <span>{score} / {stage[mode]} {mode === 'classic' ? 'taps' : 'layers'}</span>
      </div>
      {perk && <small>{perk}</small>}
    </div>
  )
}

export function StageMap({ state }) {
  const score = stageScore(state)
  const { mode } = state
  const index = stageIndex(mode, score)
  const start = Math.max(0, index - 2)
  return (
    <>
      <h2>{mode === 'classic' ? 'Classic' : 'Stack 3D'} stages · {index} cleared</h2>
      <p>{mode === 'classic' ? 'Lifetime taps increase your power multiplier.' : 'Beat your best height in one run.'} Stages never end. Sugar rush doubles the stage bonus.</p>
      <ol className="stage-map" start={start + 1}>
        {Array.from({ length: 6 }, (_, offset) => {
          const i = start + offset
          const stage = stageAt(i)
          return (
            <li key={i} aria-current={i === index ? 'step' : undefined}>
              <span>{i < index ? <Icon name="check" /> : i + 1}</span>
              <div>{stage.name}<small>{stage[mode]} {mode === 'classic' ? 'taps' : 'layers'}</small></div>
              {i < index ? 'Cleared' : `+${formatNumber(stage.bonus)}`}
            </li>
          )
        })}
      </ol>
      <h2>Double Oreos</h2>
      <p>Combine three power taps or perfect drops to double your next five taps or landings. Switch modes anytime without losing your charge.</p>
    </>
  )
}
