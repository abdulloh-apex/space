import { useEffect, useRef, useState } from 'react'
import { skies } from '../content'
import { useReveal } from '../lib/hooks'
import Ph from './Ph'
import StarDisk from './StarDisk'
import Odometer from './Odometer'

export default function Skies() {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0)
  const [out, setOut] = useState(true)
  const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [ref, inView] = useReveal<HTMLElement>({ threshold: 0.25 })
  const s = skies.list[shown]

  // warm the other pictures once the section is on screen, so a click swaps instantly
  useEffect(() => {
    if (!inView) return
    skies.list.forEach((x) => { if (x.ph.src) { const im = new Image(); im.src = x.ph.src } })
  }, [inView])

  const pick = (i: number) => {
    if (i === active) return
    setActive(i); setOut(false)
    clearTimeout(t.current)
    t.current = setTimeout(() => { setShown(i); requestAnimationFrame(() => setOut(true)) }, 420)
  }

  return (
    <section className="skies" id="skies" ref={ref}>
      <div className="wrap">
        <div className="skies__head">
          <h2 className="display">{skies.title[0]}<br />{skies.title[1]}</h2>
        </div>

        <div className="chips" role="tablist">
          {skies.list.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === active} className={`chip ${i === active ? 'is-on' : ''}`} onClick={() => pick(i)}>{x.name}</button>
          ))}
        </div>

        <div className={`sky ${out && inView ? 'is-out' : ''}`}>
          <div className="sky__stage">
            <div className="sky__disk"><StarDisk seed={s.seed} name={s.name} /></div>
            <Ph tone={s.ph.tone} label={s.ph.label} src={s.ph.src} className="sky__img" key={s.id} />
          </div>
          <div className="sky__info">
            <h3 className="sky__name">{s.name}</h3>
            <p className="sky__text">{s.text}</p>
            <dl className="sky__stats">
              <div><dt>Bortle</dt><dd><Odometer value={s.bortle} active={inView} /></dd></div>
              <div><dt>Sky mag/″²</dt><dd><Odometer value={s.sqm.toFixed(1)} active={inView} /></dd></div>
              <div><dt>Altitude m</dt><dd><Odometer value={s.alt.toLocaleString('en')} active={inView} /></dd></div>
              <div><dt>Nights</dt><dd><Odometer value={s.nights} active={inView} /></dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
