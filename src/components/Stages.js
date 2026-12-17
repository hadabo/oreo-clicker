import React from 'react'
import { STAGES, stageIndex, stageScore } from '../utils/stages'
import Icon from './Icon'

export function StageMeter({ state }) {
  const { mode, tower } = state
  const score = mode === 'stack' ? tower.height : stageScore(state)
  const index = stageIndex(mode, score)
  const stage = STAGES[index]
  const replay = stage && stageScore(state) >= stage[mode]

  return (
    <div className="stage-meter" key={index}>
      <div className="stage-title">
        <Icon name={stage ? 'flag' : 'crown'} />
        <strong>{stage ? `Stage ${index + 1} · ${stage.name}` : 'All stages cleared'}</strong>
        {stage && <span>{replay ? 'Replay' : `+${stage.bonus} Oreos`}</span>}
      </div>
      {stage && (
        <div className="stage-track">
          <progress value={score} max={stage[mode]} aria-label={stage.name} />
          <span>{score} / {stage[mode]} {mode === 'classic' ? 'taps' : 'layers'}</span>
        </div>
      )}
    </div>
  )
}

export function StageMap({ state }) {
  const score = stageScore(state)
  const { mode } = state
  const index = stageIndex(mode, score)
  return (
    <>
      <h2>{mode === 'classic' ? 'Classic' : 'Stack 3D'} stages · {index}/{STAGES.length}</h2>
      <p>{mode === 'classic' ? 'Lifetime taps power up every 20th tap.' : 'Stack in one run. The pace rises each stage.'}</p>
      <ol className="stage-map">
        {STAGES.map((stage, i) => (
          <li key={stage.name} aria-current={i === index ? 'step' : undefined}>
            <span>{i < index ? <Icon name="check" /> : i + 1}</span>
            <div>{stage.name}<small>{stage[mode]} {mode === 'classic' ? 'taps' : 'layers'}</small></div>
            {i < index ? 'Cleared' : `+${stage.bonus}`}
          </li>
        ))}
      </ol>
    </>
  )
}
