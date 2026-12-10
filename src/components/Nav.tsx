import { useState, type MouseEvent } from 'react'
import { brand, nav } from '../content'
import { scrollTo } from '../lib/lenis'
import logo from '../assets/logo.png'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const go = (e: MouseEvent, href: string) => { e.preventDefault(); setOpen(false); scrollTo(href) }
  return (
    <header className={`nav ${open ? 'is-open' : ''}`}>
      <div className="nav__bar">
        <a href="#top" className="nav__logo" onClick={(e) => go(e, '#top')}>
          <img src={logo} alt={brand.name} className="nav__logo-img" />
        </a>
        <nav className="nav__links">
          {nav.map((l) => <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a>)}
        </nav>
        <a href="#departures" className="nav__cta" onClick={(e) => go(e, '#departures')}>{brand.cta}</a>
        <button className="nav__burger" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <div className="nav__sheet">
        {nav.map((l) => <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a>)}
        <a href="#departures" onClick={(e) => go(e, '#departures')}>{brand.cta}</a>
      </div>
    </header>
  )
}

export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="logomark">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 1.5a10.5 10.5 0 0 1 0 21a6 10.5 0 0 0 0-21z" fill="currentColor" />
    </svg>
  )
}
