import React, { useId } from 'react';

/**
 * The Statement Lens mark: a magnifier's glass passing over a statement page,
 * with the line being read in coral.
 *
 * Three geometries, chosen by rendered size, all on a 512 grid:
 * - full (> 32px): four lines and a glint on the glass;
 * - compact (21–32px): heavier rim and handle, three thicker lines;
 * - small (≤ 20px): thickest rim, only the coral line, for favicons and tabs.
 */
const GEOMETRY = {
  small: {
    transform: 'translate(256 256) scale(1.0749) translate(-249.62 -249.62)',
    glassR: 93, rimR: 124, rimW: 62,
    handle: [346.9, 346.9, 402.1, 402.1, 74],
    collar: [332.8, 332.8, 346.9, 346.9, 88],
    page: 'M86 164H228L306 242V444H86Z',
    fold: 'M228 164V242H306Z',
    lines: [[112, 260, 160, 50, true]],
    glint: null,
  },
  compact: {
    transform: 'translate(256 256) scale(1.0377) translate(-252.32 -252.32)',
    glassR: 105, rimR: 128, rimW: 46,
    handle: [349.7, 349.7, 409.1, 409.1, 58],
    collar: [329.9, 329.9, 349.7, 349.7, 74],
    page: 'M86 156H234L296 218V426H86Z',
    fold: 'M234 156V218H296Z',
    lines: [[116, 210, 88, 26, false], [116, 260, 150, 32, true], [116, 316, 120, 26, false]],
    glint: null,
  },
  full: {
    transform: 'translate(256 256) scale(1.0188) translate(-253.68 -253.68)',
    glassR: 115, rimR: 132, rimW: 34,
    handle: [349.7, 349.7, 414.8, 414.8, 44],
    collar: [328.5, 328.5, 349.7, 349.7, 60],
    page: 'M90 154H240L290 204V414H90Z',
    fold: 'M240 154V204H290Z',
    lines: [[120, 206, 96, 16, false], [120, 242, 134, 20, true], [120, 282, 128, 16, false], [120, 318, 80, 16, false]],
    glint: 'M136.3 191.5A103 103 0 0 1 191.5 136.3',
  },
};

const CX = 226;
const CY = 226;

export default function LensMark({
  size = 40,
  tile = false,
  tileColor = '#0F1E4A',
  paper = '#EEF2FB',
  glass,
  fold = '#C6D1EC',
  line = '#9FB0D8',
  accent = '#FF6B57',
  title = 'Statement Lens',
  className = '',
}) {
  const clipId = `lens-${useId().replace(/:/g, '')}`;
  const g = GEOMETRY[size <= 20 ? 'small' : size <= 32 ? 'compact' : 'full'];
  // The glass sits one step darker than the tile so it reads as glass on either navy.
  const glassColor = glass || (tile && tileColor.toUpperCase() === '#162A5E' ? '#0F1E4A' : '#162A5E');
  const [hx1, hy1, hx2, hy2, hw] = g.handle;
  const [cx1, cy1, cx2, cy2, cw] = g.collar;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={className}
    >
      {tile && <rect width="512" height="512" rx="112" fill={tileColor} />}
      <defs>
        <clipPath id={clipId}>
          <circle cx={CX} cy={CY} r={g.glassR} />
        </clipPath>
      </defs>
      <g transform={g.transform}>
        <line x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke={paper} strokeWidth={hw} strokeLinecap="round" />
        <line x1={cx1} y1={cy1} x2={cx2} y2={cy2} stroke={paper} strokeWidth={cw} />
        <circle cx={CX} cy={CY} r={g.glassR} fill={glassColor} />
        <g clipPath={`url(#${clipId})`}>
          <path d={g.page} fill={paper} />
          <path d={g.fold} fill={fold} />
          {g.lines.map(([x, y, w, h, read]) => (
            <rect key={y} x={x} y={y} width={w} height={h} fill={read ? accent : line} />
          ))}
        </g>
        {g.glint && (
          <path d={g.glint} fill="none" stroke={paper} strokeOpacity="0.35" strokeWidth="7" strokeLinecap="round" />
        )}
        <circle cx={CX} cy={CY} r={g.rimR} fill="none" stroke={paper} strokeWidth={g.rimW} />
      </g>
    </svg>
  );
}
