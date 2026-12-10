import { useEffect, useRef, useState, type DependencyList, type RefObject } from 'react'
import { onFrame } from './ticker'

// Adds .is-in once the element enters the viewport.
export function useReveal<T extends Element = HTMLElement>(opts: IntersectionObserverInit = { threshold: 0.2 }): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [inView, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect() } }, opts)
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView]
}

// Calls fn(progress) every frame: 0 when the element's top hits the
// bottom of the viewport, 1 when its bottom hits the top.
export function useScrollProgress(ref: RefObject<Element | null>, fn: (p: number, r: DOMRect) => void, deps: DependencyList = []) {
  useEffect(() => {
    let last = -1
    return onFrame(() => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      if (Math.abs(p - last) > 0.0005) { last = p; fn(p, r) }
    })
  }, deps)
}

export function useClock(tz: string): string {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id) }, [])
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
