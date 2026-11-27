import { useEffect, useRef, useState } from 'react'
import './Solutions.css'

// Each solution is drawn as the side view of a shipping container.
// `color` is the container paint; `code` is the stencilled ID in the corner.
// Text that doesn't fit on a container is truncated (see CargoText).
// To swap in a vector graphic later, replace the .cbox background in Solutions.css.
const CARDS = [
  {
    color: '#1f4e5a',
    code: 'BWLU 100101 1',
    title: 'Integrated Business Planning (IBP), S & OP',
    bullets: [
      'Collaborative workflows and scenarios to finalise the business plan',
      'Advanced statistical demand forecasting for secondary and primary sales',
      'Learning algorithms for demand shaping and sensing',
      'Integrated with channel information and supply plans-related analytics',
      'Determine inventory targets and primary demand based on secondary demand',
    ],
  },
  {
    color: '#8a3b24',
    code: 'BWLU 100202 7',
    title: 'Integrated Supply Planning',
    bullets: [
      'Material requirements planning driven by real-time supply signals',
      'Capacity and constraint-aware scheduling across manufacturing and distribution',
      'Automated purchase order recommendations with exception-based review',
    ],
  },
  {
    color: '#23395b',
    code: 'BWLU 100303 2',
    title: 'Supply Partners Collaboration',
    bullets: [
      'Vendor-facing portal for order confirmations, updates, and forecasts',
      'Collaborative exception management with shared resolution workflows',
      'Joint KPI dashboards giving supply partners full visibility into shared commitments',
    ],
  },
  {
    color: '#4a5a3a',
    code: 'BWLU 100404 8',
    title: 'Channel Management',
    bullets: [
      'Management of channel sales plans and actuals, channel inventory targets and actuals, and end-user reporting',
      'Integrated with the business plan and S&OP',
      'Data gathering, business partner management, and consolidated supply chain visibility',
    ],
  },
  {
    color: '#6b2d3a',
    code: 'BWLU 100505 3',
    title: 'Product Mix and Price Optimization',
    bullets: [
      'Margin-aware product portfolio analysis and optimisation',
      'Scenario modelling to evaluate pricing decisions against demand and supply constraints',
      'Integrated signals from channel and demand plans to inform mix decisions',
    ],
  },
  {
    color: '#3b3f45',
    code: 'BWLU 100606 9',
    title: 'Detailed Order Tracking',
    bullets: [
      'End-to-end order lifecycle visibility from placement to delivery',
      'Real-time status updates across every fulfilment stage',
      'Customer-facing and internal tracking dashboards with configurable alerts',
    ],
  },
]

// Title + bullets painted on a container. The text box has a fixed size (set by
// the container in CSS) and clips overflow; this trims the text so the cut lands
// on a whole line: the last visible bullet ends in "…", leftovers are counted.
function CargoText({ title, bullets, onHiddenChange }) {
  const bodyRef = useRef(null)

  useEffect(() => {
    const body = bodyRef.current
    if (!body) return

    const lineHeightOf = el => {
      const cs = getComputedStyle(el)
      return parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2
    }

    const fit = () => {
      const title = body.querySelector('.cbox__title')
      const items = [...body.querySelectorAll('li')]

      // Reset to the untruncated state before measuring
      title.style.removeProperty('--title-lines')
      items.forEach(li => {
        li.style.display = ''
        li.style.removeProperty('--clamp')
        li.classList.remove('is-clamped')
      })

      const limit = body.clientHeight
      const linesLeft = el => Math.floor((limit - el.offsetTop) / lineHeightOf(el))

      // Title first: if even the title doesn't fit, cut it to the lines that do
      if (title.offsetTop + title.offsetHeight > limit) {
        title.style.setProperty('--title-lines', Math.max(1, linesLeft(title)))
      }

      // Then bullets: keep whole ones, cut the first that overflows, hide the rest
      let hidden = 0
      let cut = false
      for (const li of items) {
        if (cut) { li.style.display = 'none'; hidden++; continue }
        if (li.offsetTop + li.offsetHeight <= limit) continue
        cut = true
        const lines = linesLeft(li)
        if (lines >= 1) {
          li.classList.add('is-clamped')
          li.style.setProperty('--clamp', lines)
        } else {
          li.style.display = 'none'
          hidden++
        }
      }
      onHiddenChange(hidden)
    }

    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(body)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [bullets, onHiddenChange])

  return (
    <div ref={bodyRef} className="cbox__body">
      <h3 className="cbox__title">{title}</h3>
      <ul className="cbox__bullets">
        {bullets.map((b, j) => <li key={j}>{b}</li>)}
      </ul>
    </div>
  )
}

function Container({ card }) {
  const { color, code, title, bullets } = card
  const [hidden, setHidden] = useState(0)

  return (
    <article className="cbox" style={{ '--box': color }}>
      {/* 3D faces behind the front. The perspective decides which show:
          above eye level → underside, below → roof, off-centre → an end. */}
      <i className="cbox__face cbox__face--top"    aria-hidden="true" />
      <i className="cbox__face cbox__face--bottom" aria-hidden="true" />
      <i className="cbox__face cbox__face--left"   aria-hidden="true" />
      <i className="cbox__face cbox__face--right"  aria-hidden="true" />

      <i className="cbox__corner cbox__corner--tl" aria-hidden="true" />
      <i className="cbox__corner cbox__corner--tr" aria-hidden="true" />
      <i className="cbox__corner cbox__corner--bl" aria-hidden="true" />
      <i className="cbox__corner cbox__corner--br" aria-hidden="true" />

      <span className="cbox__marks" aria-hidden="true">
        <span className="cbox__code">{code}</span>
        <span className="cbox__size">22G1</span>
      </span>

      <CargoText title={title} bullets={bullets} onHiddenChange={setHidden} />

      {hidden > 0 && (
        <span className="cbox__more" aria-hidden="true">+{hidden} more</span>
      )}
    </article>
  )
}

export default function Solutions() {
  return (
    <div className="solutions">
      <div className="container">
        <div className="solutions__header">
          <h2 className="section-heading">Solutions</h2>
          <p className="section-subtext">
            From integrated business planning to last-mile order tracking, Breakwalls covers
            the full breadth of supply chain decision-making in one connected platform.
          </p>
        </div>

        <div className="solutions__yard">
          {CARDS.map(card => <Container key={card.title} card={card} />)}
        </div>
      </div>
    </div>
  )
}
