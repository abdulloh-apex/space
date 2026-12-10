// Simple synodic-month model: good to within a few hours, enough for a phase icon.
const SYN = 29.530588853
const REF = Date.UTC(2000, 0, 6, 18, 14) / 864e5

export function moonAge(date: Date): number {
  const d = date.getTime() / 864e5 - REF
  return ((d % SYN) + SYN) % SYN
}
export function moonPhase(date: Date): number { return moonAge(date) / SYN } // 0 new → 0.5 full → 1 new
export function illumination(date: Date): number { return (1 - Math.cos(moonPhase(date) * 2 * Math.PI)) / 2 }
export function nextNewMoon(from: Date = new Date()): Date {
  return new Date(from.getTime() + (SYN - moonAge(from)) * 864e5)
}
// SVG path of the lit part of the moon
export function moonPath(p: number, cx = 12, cy = 12, r = 10): string {
  const k = Math.cos(2 * Math.PI * p)
  const rx = Math.max(0.001, r * Math.abs(k))
  if (p < 0.5) return `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} ${cx} ${cy - r}Z`
  return `M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}A${rx} ${r} 0 0 ${k > 0 ? 1 : 0} ${cx} ${cy - r}Z`
}
