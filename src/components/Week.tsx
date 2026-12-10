import { useEffect, useRef, useState } from 'react'
import { week } from '../content'
import { onFrame } from '../lib/ticker'
import Ph from './Ph'

// Sticky frame on the left; each step opens its own picture from the centre.
export default function Week() {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    let cur = 0
    return onFrame(() => {
      const box = list.current?.getBoundingClientRect()
      if (!box || box.bottom < -200 || box.top > window.innerHeight + 200) return
      const items = list.current!.querySelectorAll('.step')
      const mid = window.innerHeight * 0.5
      let best = 0, bd = 1e9
      items.forEach((el, i) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i } })
      if (best !== cur) { cur = best; setActive(best) }
    })
  }, [])

  return (
    <section className="week" id="week">
      <div className="wrap week__grid">
        <div className="week__left">
          <div className="week__sticky">
            <h2 className="display display--sm">{week.title} <em>{week.titleEm}</em></h2>
            <div className="shot">
              {week.steps.map((s, i) => (
                <Ph key={s.n} tone={s.ph.tone} label={s.ph.label} src={s.ph.src}
                  className={`shot__img ${i === active ? 'is-on' : ''} ${i < active ? 'is-past' : ''}`} />
              ))}
              <span className="shot__n">{week.steps[active].n}</span>
              <i className="br br--tl" /><i className="br br--tr" /><i className="br br--bl" /><i className="br br--br" />
            </div>
          </div>
        </div>

        <ol className="week__list" ref={list}>
          {week.steps.map((s, i) => (
            <li key={s.n} className={`step ${i === active ? 'is-on' : ''}`}>
              <span className="step__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <Ph tone={s.ph.tone} label={s.ph.label} src={s.ph.src} className="step__img" />
              <i className="br br--tl" /><i className="br br--tr" /><i className="br br--bl" /><i className="br br--br" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
