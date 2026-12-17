const paths = {
  install: 'M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5M9 18h3M18 3v8m-4-4h8',
  play: 'M6 3l14 9-14 9Z',
  shop: 'M4 8h16l1 13H3L4 8Zm4 2V7a4 4 0 0 1 8 0v3',
  stats: 'M3 21h18M5 17v-6h3v6zm6 0V3h3v14zm6 0V7h3v10z',
  factory: 'M3 21V10l6 4v-4l6 4 1-11h4l1 18H3Zm3-4h2m3 0h2m3 0h2M16 7h4',
  mine: 'M2 20h20M4 20l2-13h12l2 13M4 7V4h16v3zM8 20v-6a4 4 0 0 1 8 0v6M6 10h3m6 0h3m-8 7h4',
  spaceship: 'M6 14C8 6 14 3 21 3c0 7-3 13-11 15l-4-4ZM7 11H3l4-5 5 1m1 10v4l5-4-1-5M7 17l-5 5m1-6-1 2m6 2-2 2M17 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  laboratory: 'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15q3-2 5 0t5 0m-6 3h.2m2-7h.2',
  portal: 'M12 2C3 2 1 22 12 22S21 2 12 2ZM12 5c-5 0-6 14 0 14s6-14 0-14Zm-1 10q-2-4 2-6m6-6v4m-2-2h4M3 15v4m-2-2h4',
  cookie: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 9h1m4-2h1m1 6h1m-7 3h1m1-4h.5',
  stack: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  trophy: 'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 8 6 8m8-8h4q0 8-6 8m-3 1v4m-5 3h10l-2-3H9Z',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7Z',
  gift: 'M4 10v11h16V10M2 6h20v4H2zm10 0v15M12 6C4 7 5 0 9 2q2 1 3 4 1-3 3-4c4-2 5 5-3 4Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
  flame: 'M9 2c4 8-5 7-4 14a7 7 0 0 0 14-1q0-4-3-7l-1 4Q15 5 9 2Zm3 12q-5 6 0 8 5-2 0-8Z',
  crown: 'M5 18h14l2-12-5 5-4-8-4 8-5-5ZM6 21h12',
  palette: 'M13 3a9 9 0 1 0-1 18c4 0-2-6 4-6 8 0 6-12-3-12ZM7 13h.5M9 8h.5M14 7h.5M17 11h.5',
  settings: 'M3 7h4m6 0h8M3 17h9m6 0h3M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm5 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  sound: 'M3 9h4l5-5v16l-5-5H3Zm12-1q4 4 0 8m3-11q7 7 0 14',
  save: 'M4 3h13l4 4v14H3V3Zm3 0v6h9V3M7 21v-8h10v8',
  export: 'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  import: 'M12 15V3M7 8l5-5 5 5M3 15v6h18v-6',
  reset: 'M4 5v6h6M4 11a8 8 0 1 1 1 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  check: 'M4 12l5 5L20 6',
  flag: 'M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0',
  spark: 'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
}

export default function Icon({ name }) {
  if (['pointer', 'grandma', 'farm'].includes(name)) {
    return <span className={`line-icon original icon-${name}`} aria-hidden="true" />
  }
  return (
    <svg className="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
