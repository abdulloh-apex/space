// ?capture — used when recording the demo video: images load eagerly and
// the shaders keep a fixed resolution (frame time is simulated then).
export const CAPTURE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('capture')
