/**
 * Guilloché geometry: the fine-line engraving used on cheques and banknotes.
 * Pure functions returning SVG path strings for the landing page's faint
 * background engraving: the large rosette and the wave bands.
 */

const TAU = Math.PI * 2;

/**
 * Closed ring whose radius oscillates: r(θ) = R + A·sin(kθ + phase).
 * Drawing several of these with staggered phases produces the woven band.
 */
export function ringPath(cx, cy, R, A, k, phase, steps = 360) {
  let d = '';
  for (let s = 0; s <= steps; s += 1) {
    const t = (s / steps) * TAU;
    const r = R + A * Math.sin(k * t + phase);
    const x = cx + r * Math.cos(t);
    const y = cy + r * Math.sin(t);
    d += `${s === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

/** A family of phase-staggered rings forming one guilloché band. */
export function rosetteBand({ cx = 50, cy = 50, R, A, k, lines, steps }) {
  return Array.from({ length: lines }, (_, i) =>
    ringPath(cx, cy, R, A, k, (i / lines) * TAU, steps)
  );
}

/**
 * Horizontal woven wave: two summed sines per line, phases staggered so the
 * lines cross and form the lattice seen along the edge of a cheque.
 */
export function wavePath({ width, y0, a1, l1, a2, l2, phase, step = 6 }) {
  let d = '';
  for (let x = 0; x <= width; x += step) {
    const y =
      y0 +
      a1 * Math.sin((TAU * x) / l1 + phase) +
      a2 * Math.sin((TAU * x) / l2 - phase * 1.7);
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(2)}`;
  }
  return d;
}

export function waveBand({ width, y0, a1, l1, a2, l2, lines }) {
  return Array.from({ length: lines }, (_, i) =>
    wavePath({ width, y0, a1, l1, a2, l2, phase: (i / lines) * TAU })
  );
}
