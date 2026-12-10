import { useRef } from 'react'
import { brand, closing } from '../content'
import { useClock, useScrollProgress } from '../lib/hooks'
import { scrollTo } from '../lib/lenis'
import { LogoMark } from './Nav'
import Eclipse from './Eclipse'

export default function Closing() {
  const ref = useRef<HTMLElement>(null)
  const t = useRef(0)
  const stage = useRef<HTMLDivElement>(null)
  // pinned: scrolling slides the moon across the sun; totality at ~80%
  useScrollProgress(ref, (_, r) => {
    const travel = r.height - window.innerHeight
    const p = Math.min(1, Math.max(0, -r.top / travel))
    t.current = Math.min(1, p / 0.8)
    stage.current!.style.setProperty('--end', Math.min(1, Math.max(0, (p - 0.7) / 0.25)).toFixed(3))
  })
  return (
    <section className="closing" ref={ref}>
      <div className="closing__stage" ref={stage}>
        <Eclipse tRef={t} />
        <div className="wrap closing__def">
          <p className="def"><b>{closing.word}</b> <span>{closing.phonetic}</span> <i>{closing.kind}</i></p>
          <p className="def__text">{closing.definition}</p>
        </div>
        <div className="closing__end">
          <h2 className="closing__title">
            {closing.title.map((l) => <span key={l}>{l}</span>)}
          </h2>
          <a href="#departures" className="btn" onClick={(e) => { e.preventDefault(); scrollTo('#departures') }}>{brand.cta} <span>→</span></a>
        </div>
      </div>
    </section>
  )
}

function Clock({ name, tz }: { name: string; tz: string }) {
  const t = useClock(tz)
  return <span className="clock"><small>{name}</small>{t}</span>
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__brand"><LogoMark size={28} /><span>{brand.name}</span></div>
        <div className="foot__clocks">{closing.clocks.map((c) => <Clock key={c.name} {...c} />)}</div>
        <div className="foot__links">
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
          {closing.links.map((l) => <a key={l} href="#">{l}</a>)}
        </div>
        <p className="foot__copy">© {new Date().getFullYear()} {brand.name}. Template concept — every image and line is replaceable.</p>
      </div>
    </footer>
  )
}
