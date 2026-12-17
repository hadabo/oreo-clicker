import React from 'react'
import { formatNumber, formatSpeed } from '../utils/formatNumber'

function GadgetsList({ gadgets, buyGadget, oreos }) {
  const listItems = gadgets.map(gadget => (
    <li className="automation-item" key={gadget.type}>
      <button 
        className={`buy-gadget ${oreos >= gadget.cost ? 'available' : ''}`}
        onClick={() => buyGadget(gadget.type)}
        aria-label={`Buy ${gadget.type} for ${formatNumber(gadget.cost)} oreos. Produces ${formatSpeed(gadget.speed)} oreos per second. Currently own ${gadget.count}.`}
      >
        <i className={`icon icon-${gadget.type}`} aria-hidden="true" />
        <span className="gadget-name">{gadget.type} <span key={gadget.count} className="gadgets-count">
          ×{gadget.count}
        </span></span>
        <span className="gadget-cost">
          {formatNumber(gadget.cost)} <small>Oreos</small>
        </span>
        <small>+{formatSpeed(gadget.speed)} / sec</small>
      </button>
    </li>
  ))

  return (
    <div>
      <h2>Gadgets</h2>
      <p>Earn Oreos automatically in both modes.</p>
      <ul className="automation-store">
        {listItems}
      </ul>
    </div>
  )
}

export default React.memo(GadgetsList)
