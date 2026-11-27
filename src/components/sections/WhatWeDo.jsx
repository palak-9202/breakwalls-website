import { useState } from 'react'
import './WhatWeDo.css'
import bwMark from '../../assets/images/bw-mark-white.png'

// `short` is the label shown on the hexagon; `title` is shown in the detail panel.
const SUBSECTIONS = [
  {
    short: 'Plan & Track',
    title: 'Integrated Plan, Execution Tracking and Analytics',
    bullets: [
      'End-to-end visibility connecting your business plan to live execution across every function',
      'Real-time tracking of key performance indicators with automated variance alerts',
      'Unified analytics layer enabling faster, evidence-based decisions at every level of the organisation',
    ],
  },
  {
    short: 'Multi-Tier Supply Chain',
    title: 'Multi Tier Extended Supply Chain',
    bullets: [
      'Full visibility across Tier 1, 2, and 3 supply partners — not just your direct suppliers',
      'Collaborative planning workflows that pull upstream and downstream partners into a single view',
      'Early warning systems that surface disruption signals before they impact production or service levels',
    ],
  },
  {
    short: 'Sense & Respond',
    title: 'Sense and Response',
    bullets: [
      'Continuous sensing of demand signals, supply variances, and market events in near real time',
      'Automated alert and response workflows that trigger the right actions without manual intervention',
      'Adaptive planning engines that rebalance inventory, capacity, and commitments as conditions change',
    ],
  },
  {
    short: 'Rapid Rollout',
    title: 'Modular, Flexible and Rapid Implementations',
    bullets: [
      'Deploy only the modules you need today — expand incrementally without rearchitecting',
      'Pre-built connectors for SAP, Oracle, and all major ERP and data platforms reduce integration effort dramatically',
      'Structured rapid-deployment methodology gets you live in weeks, not months',
    ],
  },
  {
    short: 'In-Line Analytics',
    title: 'In-Line, Contextual Analytics',
    bullets: [
      'Insights surfaced directly inside planning and execution workflows — no tab-switching, no separate BI tool',
      'Contextual recommendations presented at the exact moment a decision needs to be made',
      'Full drill-down from executive summary to individual transaction without leaving your workflow',
    ],
  },
  {
    short: 'Future-Ready IT',
    title: 'Include Innovations in IT Roadmap',
    bullets: [
      'Cloud-native architecture designed to absorb new capabilities — AI, ML, IoT — as your IT roadmap evolves',
      'Open APIs and modular design make it straightforward to plug in emerging technologies without rework',
      'Governance-ready security and compliance framework aligned with enterprise IT standards',
    ],
  },
]

const RADIUS   = 40    // hexagon radius (centre → corner), in % of the orbit box
const INTERVAL = 5000  // auto-advance, ms

// ── Geometry ──────────────────────────────────────────────────────────────
// SVG units: the orbit box is 100 × 100 with its centre at 50,50.
// Hexagons are pointy-top: the first corner is at 12 o'clock.
const C = 50
const hexCorners = (cx, cy) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (-90 + 60 * i) * (Math.PI / 180)
    return [cx + RADIUS * Math.cos(a), cy + RADIUS * Math.sin(a)]
  })

const MAIN_HEX = hexCorners(C, C)

// The clickable points sit on the corners of the main hexagon, clockwise from the top.
const POINTS   = MAIN_HEX.map(([x, y]) => ({ x, y }))
const HEX_PATH = 'M' + MAIN_HEX.map(([x, y]) => `${x},${y}`).join('L') + 'Z'

// Honeycomb around the main hexagon: the 6 hexagons that share an edge with it.
// Their centres are √3·R away, in the direction of each edge's midpoint.
// Edges are de-duplicated so shared edges are only drawn once.
const HONEYCOMB_PATH = (() => {
  const edgeId = (p, q) => [p, q].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).sort().join('|')
  const drawn = new Set(MAIN_HEX.map((p, i) => edgeId(p, MAIN_HEX[(i + 1) % 6])))  // main hex drawn separately
  let d = ''
  for (let k = 0; k < 6; k++) {
    const a  = (-60 + 60 * k) * (Math.PI / 180)
    const hex = hexCorners(C + Math.sqrt(3) * RADIUS * Math.cos(a), C + Math.sqrt(3) * RADIUS * Math.sin(a))
    hex.forEach((p, i) => {
      const q  = hex[(i + 1) % 6]
      const id = edgeId(p, q)
      if (drawn.has(id)) return
      drawn.add(id)
      d += `M${p[0].toFixed(2)},${p[1].toFixed(2)}L${q[0].toFixed(2)},${q[1].toFixed(2)}`
    })
  }
  return d
})()

const pad = n => String(n).padStart(2, '0')

export default function WhatWeDo() {
  const [active, setActive]   = useState(0)
  const [paused, setPaused]   = useState(false)   // hovering
  const [stopped, setStopped] = useState(false)   // user has taken control

  // Auto-advance is driven by the progress bar's animation ending, so pausing
  // on hover freezes the bar and the timer together.
  const advance = () => setActive(a => (a + 1) % SUBSECTIONS.length)
  const select = i => { setActive(i); setStopped(true) }
  const item   = SUBSECTIONS[active]

  return (
    <div className="what-we-do">
      <div className="container">
        <div className="what-we-do__header">
          <h2 className="section-heading">What We Do</h2>
          <p className="section-subtext">
            Breakwalls brings together demand, supply, channel, and partner data into a single,
            actionable system — so your organisation can sense change and respond faster than
            the competition.
          </p>
        </div>

        <div
          className="wwd"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* ── Orbit ─────────────────────────────────────────────── */}
          <div className="wwd__orbit">
            <svg className="wwd__svg" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                {/* Honeycomb fade-out. Masks are multiplied by nesting:
                    radial fade from the main hexagon × soft cut-offs where text sits. */}
                <radialGradient id="wwd-g-radial" cx="50" cy="50" r="105" gradientUnits="userSpaceOnUse">
                  <stop offset="0.38" stopColor="#fff" />
                  <stop offset="1"    stopColor="#000" />
                </radialGradient>
                <radialGradient id="wwd-g-radial-sm" cx="50" cy="50" r="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0.5" stopColor="#fff" />
                  <stop offset="1"   stopColor="#000" />
                </radialGradient>
                {/* above: the section heading */}
                <linearGradient id="wwd-g-top" x1="0" y1="-8" x2="0" y2="6" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#000" />
                  <stop offset="1" stopColor="#fff" />
                </linearGradient>
                {/* right (desktop): the detail panel */}
                <linearGradient id="wwd-g-right" x1="96" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </linearGradient>
                {/* below (stacked layout): the detail panel */}
                <linearGradient id="wwd-g-bottom" x1="0" y1="96" x2="0" y2="106" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </linearGradient>
                {[
                  ['wwd-m-radial', 'wwd-g-radial'],
                  ['wwd-m-radial-sm', 'wwd-g-radial-sm'],
                  ['wwd-m-top', 'wwd-g-top'],
                  ['wwd-m-right', 'wwd-g-right'],
                  ['wwd-m-bottom', 'wwd-g-bottom'],
                ].map(([id, grad]) => (
                  <mask key={id} id={id} maskUnits="userSpaceOnUse" x="-150" y="-150" width="400" height="400">
                    <rect x="-150" y="-150" width="400" height="400" fill={`url(#${grad})`} />
                  </mask>
                ))}
              </defs>

              {/* Honeycomb — side-by-side layout */}
              <g className="wwd__honeycomb wwd__honeycomb--wide" mask="url(#wwd-m-top)">
                <g mask="url(#wwd-m-right)">
                  <path d={HONEYCOMB_PATH} mask="url(#wwd-m-radial)" />
                </g>
              </g>
              {/* Honeycomb — stacked layout (panel below) */}
              <g className="wwd__honeycomb wwd__honeycomb--stacked" mask="url(#wwd-m-top)">
                <g mask="url(#wwd-m-bottom)">
                  <path d={HONEYCOMB_PATH} mask="url(#wwd-m-radial-sm)" />
                </g>
              </g>

              <path className="wwd__hex" d={HEX_PATH} />
              <path className="wwd__hex-flow" d={HEX_PATH} />
              {POINTS.map((p, i) => (
                <line
                  key={i}
                  className={`wwd__spoke${i === active ? ' wwd__spoke--active' : ''}`}
                  x1="50" y1="50" x2={p.x} y2={p.y}
                />
              ))}
            </svg>

            <div className="wwd__hub">
              <span className="wwd__hub-pulse" aria-hidden="true" />
              <img src={bwMark} alt="Breakwalls" className="wwd__hub-logo" />
            </div>

            {SUBSECTIONS.map(({ short }, i) => (
              <button
                key={short}
                type="button"
                className={`wwd__node${i === active ? ' wwd__node--active' : ''}`}
                style={{ left: `${POINTS[i].x}%`, top: `${POINTS[i].y}%` }}
                onClick={() => select(i)}
                aria-pressed={i === active}
                aria-label={SUBSECTIONS[i].title}
              >
                <span className="wwd__node-num">{pad(i + 1)}</span>
                <span className="wwd__node-label">{short}</span>
              </button>
            ))}
          </div>

          {/* ── Detail panel ──────────────────────────────────────── */}
          <div className="wwd__panel" aria-live="polite">
            <div className="wwd__panel-meta">
              <span>{pad(active + 1)} / {pad(SUBSECTIONS.length)}</span>
              {!stopped && (
                <span className="wwd__progress">
                  <span
                    key={active}
                    className="wwd__progress-bar"
                    onAnimationEnd={advance}
                    style={{
                      animationDuration: `${INTERVAL}ms`,
                      animationPlayState: paused ? 'paused' : 'running',
                    }}
                  />
                </span>
              )}
            </div>

            <div key={active} className="wwd__panel-body">
              <h3 className="wwd__panel-title">{item.title}</h3>
              <ul className="wwd__panel-bullets">
                {item.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
