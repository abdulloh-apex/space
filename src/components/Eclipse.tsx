import { useEffect, useRef, type RefObject } from 'react'
import { onFrame } from '../lib/ticker'
import { createQuad, adaptiveScale } from '../lib/gl'
import { reducedMotion } from '../lib/hooks'
import { CAPTURE } from '../lib/env'

// Solar eclipse in one fragment shader. As the moon covers the sun the camera
// "exposure" opens up: the glare dies down, Baily's beads and the diamond ring
// flash on the jagged lunar limb, then the chromosphere, prominences and the
// streaming corona come out at totality. `tRef` (0..1) is the moon's travel.

const FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes, uMoon, uMouse;
uniform float uTime, uFrac, uR;
out vec4 o;

float h11(float n) { return fract(sin(n) * 43758.5453); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }
float n2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.02 + 7.1; a *= 0.5; } return s; }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 p = (uv - vec2(0.0, 0.09)) / uR;   // sun radius = 1, sits a bit high
  float d = length(p);
  float a = atan(p.y, p.x);

  // moon with a mountainous limb
  vec2 mp = p - uMoon;
  float ma = atan(mp.y, mp.x);
  float mr = 1.028 + (n1(ma * 9.0) - 0.5) * 0.012 + (n1(ma * 41.0) - 0.5) * 0.006;
  float inMoon = smoothstep(mr + 0.004, mr - 0.004, length(mp));

  // photosphere: limb darkening + granulation
  float mu = sqrt(max(0.0, 1.0 - d * d));
  float gran = 0.85 + 0.3 * fbm(p * 18.0 + uTime * 0.05);
  vec3 photo = mix(vec3(1.0, 0.36, 0.22), vec3(1.0, 0.93, 0.88), pow(mu, 0.6)) * (0.35 + 0.65 * pow(mu, 0.5)) * gran;
  float disk = smoothstep(1.0, 0.996, d);

  // chromosphere and prominences hug the limb
  float rim = max(0.0, d - 1.0);
  float chromo = exp(-rim * 70.0) * step(0.999, d);
  float prom = smoothstep(0.62, 0.85, fbm(vec2(a * 6.0, rim * 18.0 - uTime * 0.08))) * exp(-rim * 14.0) * step(1.0, d);

  // corona: radial streamers, brighter near the poles' equator, slowly drifting
  float rays = fbm(vec2(a * 5.0, 0.6) + vec2(0.0, uTime * 0.02));
  float fine = fbm(vec2(a * 22.0, log(max(d, 1.0)) * 1.5 - uTime * 0.03));
  float eq = 0.55 + 0.45 * abs(cos(a));
  float corona = pow(max(d, 1.0), -3.2) * (0.35 + 1.3 * rays * rays) * (0.7 + 0.6 * fine) * eq * step(1.0, d);
  corona += pow(max(d, 1.0), -7.0) * 0.8 * step(1.0, d);

  // what the camera sees, minus the moon
  vec3 sun = photo * disk * 9.0;
  vec3 halo = vec3(1.0, 0.18, 0.1) * chromo * 2.2 + vec3(1.0, 0.12, 0.06) * prom * 1.4;
  vec3 cor = mix(vec3(1.0, 0.42, 0.32), vec3(1.0, 0.86, 0.8), smoothstep(1.6, 1.0, d)) * corona * 1.1;
  vec3 scene = (sun + halo + cor) * (1.0 - inMoon);

  // the brightest visible sliver: diamond ring + Baily's beads along the limb
  vec2 dir = length(uMoon) > 0.0001 ? -normalize(uMoon) : vec2(1.0, 0.0);
  vec2 bead = dir * 1.0;
  float near = smoothstep(0.08, 0.0, uFrac) * step(0.0001, uFrac);
  float bd = length(p - bead);
  float spike = exp(-abs((p - bead).x) * 90.0) * exp(-abs((p - bead).y) * 3.0) + exp(-abs((p - bead).y) * 90.0) * exp(-abs((p - bead).x) * 3.0);
  scene += vec3(1.0, 0.9, 0.86) * near * (exp(-bd * 28.0) * 6.0 + exp(-bd * 5.0) * 0.8 + spike * 0.6);

  // glare: light scattered in air/lens in front of everything, from the visible sun
  float glare = uFrac * (exp(-max(0.0, d - 0.8) * 2.2) * 1.4 + exp(-d * 0.7) * 0.35);
  scene += vec3(1.0, 0.42, 0.3) * glare;

  // cursor: a soft warm spot, as if you held up a filter
  float md = length(uv - uMouse);
  scene += vec3(1.0, 0.3, 0.2) * exp(-md * md * 40.0) * 0.06 * (0.2 + (1.0 - uFrac));

  // auto exposure: dark adapts as the sun disappears
  float expo = 1.0 / (0.12 + uFrac * 2.6);
  vec3 col = 1.0 - exp(-scene * expo * 0.35);
  col += (h21(gl_FragCoord.xy + fract(uTime) * 77.0) - 0.5) * 0.014;
  o = vec4(max(col, 0.0) + vec3(0.01, 0.005, 0.005), 1.0);
}
`

// fraction of the sun's disk left uncovered (circles r = 1 and R at distance dd)
function visible(dd: number, R = 1.028): number {
  const r = 1
  if (dd >= r + R) return 1
  if (dd <= R - r) return 0
  const a1 = Math.acos((dd * dd + r * r - R * R) / (2 * dd * r))
  const a2 = Math.acos((dd * dd + R * R - r * r) / (2 * dd * R))
  const over = r * r * a1 + R * R * a2 - 0.5 * Math.sqrt((-dd + r + R) * (dd + r - R) * (dd - r + R) * (dd + r + R))
  return Math.max(0, 1 - over / Math.PI)
}

export default function Eclipse({ tRef }: { tRef?: RefObject<number> }) {
  const host = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = host.current!, canvas = cv.current!
    const quad = createQuad(canvas, FRAG, ['uRes', 'uMoon', 'uMouse', 'uTime', 'uFrac', 'uR'])
    if (!quad) { el.classList.add('ecl--static'); return }
    const still = reducedMotion()
    const sc = adaptiveScale({ base: 0.7, min: 0.35, max: 0.9, budget: 9e5 })
    let W = 0, H = 0
    const resize = () => { W = el.clientWidth; H = el.clientHeight; const [w, h] = sc.size(W, H, Math.min(2, window.devicePixelRatio || 1)); quad.resize(w, h) }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)
    const m = { x: 9, y: 9 }
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); m.x = (e.clientX - b.left - b.width / 2) / b.height; m.y = (b.height / 2 - (e.clientY - b.top)) / b.height }
    window.addEventListener('pointermove', move)
    let last = performance.now(), time = 0, t = 0
    const off = onFrame((now) => {
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) { last = now; return }
      const dtMs = Math.min(100, now - last); last = now
      if (!CAPTURE && sc.tick(dtMs)) resize()
      time += still ? 0 : dtMs / 1000
      t += ((tRef?.current ?? 0) - t) * 0.12
      const k = 1 - t
      const mx = k * 2.35, my = k * 0.45
      const frac = visible(Math.hypot(mx, my))
      const R = W / H < 0.8 ? 0.13 : 0.16
      quad.draw({ uRes: [canvas.width, canvas.height], uMoon: [mx, my], uMouse: [m.x, m.y], uTime: time, uFrac: frac, uR: R })
    })
    return () => { off(); ro.disconnect(); window.removeEventListener('pointermove', move); quad.dispose() }
  }, [])
  return <div className="ecl" ref={host} aria-hidden><canvas ref={cv} /></div>
}
