// Shared between the preloader and the black hole: while loading the hole is
// small and centred; when the loader finishes it grows into the hero.
export const intro: { done: boolean; start: number | null; duration: number } = { done: false, start: null, duration: 1700 }

export function introValue(now: number): number {
  if (!intro.done) return 1
  if (intro.start == null) intro.start = now
  const x = Math.min(1, (now - intro.start) / intro.duration)
  return 1 - (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
}
