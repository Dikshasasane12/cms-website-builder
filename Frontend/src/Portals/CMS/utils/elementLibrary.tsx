import { useId, type CSSProperties, type ReactNode } from 'react';
import { MAP_REGIONS, WORLD_COUNTRIES, WORLD_DOTS, WORLD_SIZE } from './worldMapData';

// ─────────────────────────────────────────────────────────────────────────
// Elements = ready-made vector artwork (shapes, technology illustrations,
// maps) that is drawn in code, so colours can be changed in the Properties
// Panel and nothing needs to be uploaded or downloaded.
// To add a new element: add one entry to ELEMENTS at the bottom.
// ─────────────────────────────────────────────────────────────────────────

export type ElementCategory = 'shapes' | 'technology' | 'maps';


// Which controls the Properties Panel shows for an element.
export type ElementControl =
  | 'fill' | 'fill2' | 'stroke' | 'strokeWidth' | 'cornerRadius' | 'bg' | 'map';

export interface DrawCtx {
  uid: string;
  fill: string;
  fill2: string;
  stroke: string;
  sw: number;
  paint: string; // fill, or url(#gradient) when a 2nd colour is set
  style: Record<string, any>;
  content: Record<string, any>;
}

export interface ElementDef {
  id: string;
  label: string;
  category: ElementCategory;
  widthPercent: number;
  heightPercent: number;
  controls: ElementControl[];
  defaults: Record<string, any>;
  viewBox: string;
  fit: 'stretch' | 'contain' | 'cover';
  css?: (ctx: DrawCtx) => CSSProperties; // pure-CSS shapes (rectangle, circle…)
  draw?: (ctx: DrawCtx) => ReactNode;     // SVG artwork
}

// ── helpers ──────────────────────────────────────────────────────────────

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const poly = (ctx: DrawCtx, points: string) => (
  <polygon points={points} {...sp(ctx)} />
);

function sp(ctx: DrawCtx) {
  return {
    fill: ctx.paint,
    stroke: ctx.sw > 0 ? ctx.stroke : 'none',
    strokeWidth: ctx.sw,
    vectorEffect: 'non-scaling-stroke' as const,
    strokeLinejoin: 'round' as const,
  };
}

function starPoints(cx: number, cy: number, outer: number, inner: number, n: number) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const cssPaint = (ctx: DrawCtx) =>
  ctx.fill2
    ? `linear-gradient(${ctx.style.gradientAngle ?? 135}deg, ${ctx.fill}, ${ctx.fill2})`
    : ctx.fill;

// A glowing network globe — used by the "Globe" and "Hero banner" elements.
function globe(ctx: DrawCtx, cx: number, cy: number, R: number, rings: boolean) {
  const rand = rng(7);
  const id = (n: string) => `${ctx.uid}${n}`;
  const pts: [number, number][] = [];
  while (pts.length < 46) {
    const a = rand() * Math.PI * 2;
    const r = R * Math.sqrt(rand()) * 0.92;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  const lines: ReactNode[] = [];
  pts.forEach((p, i) =>
    pts.slice(i + 1).forEach((q, j) => {
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < R * 0.38)
        lines.push(<line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />);
    })
  );
  return (
    <>
      <defs>
        <radialGradient id={id('s')} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor={ctx.fill} />
          <stop offset="0.55" stopColor={ctx.fill} stopOpacity="0.85" />
          <stop offset="1" stopColor={ctx.fill2 || '#0b1e5b'} />
        </radialGradient>
        <radialGradient id={id('g')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.6" stopColor={ctx.fill} stopOpacity="0.5" />
          <stop offset="1" stopColor={ctx.fill} stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('c')}><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.45} fill={`url(#${id('g')})`} />
      <circle cx={cx} cy={cy} r={R} fill={`url(#${id('s')})`} />
      <g clipPath={`url(#${id('c')})`} fill="none" stroke="#bfdbfe" strokeOpacity="0.35" strokeWidth={Math.max(R / 200, 0.8)}>
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => {
          const dy = (k * R) / 4.6;
          const rx = Math.sqrt(Math.max(R * R - dy * dy, 0));
          return <ellipse key={k} cx={cx} cy={cy + dy} rx={rx} ry={rx * 0.12} />;
        })}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <ellipse key={k} cx={cx} cy={cy} rx={R * Math.abs(Math.cos((k * Math.PI) / 6))} ry={R}
            transform={`rotate(-20 ${cx} ${cy})`} />
        ))}
      </g>
      <g stroke="#bfdbfe" strokeOpacity="0.45" strokeWidth={Math.max(R / 250, 0.6)}>{lines}</g>
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={Math.max(R / 80, 1.5)} fill="#e0f2fe" />)}
      {rings && (
        <>
          <ellipse cx={cx} cy={cy + R + R * 0.16} rx={R * 1.15} ry={R * 0.15} fill="none" stroke={ctx.fill} strokeOpacity="0.5" strokeWidth={Math.max(R / 120, 1)} />
          <ellipse cx={cx} cy={cy + R + R * 0.16} rx={R * 1.4} ry={R * 0.22} fill="none" stroke={ctx.fill} strokeOpacity="0.25" strokeWidth={Math.max(R / 120, 1)} />
        </>
      )}
    </>
  );
}

// ── maps ─────────────────────────────────────────────────────────────────

function drawMap(ctx: DrawCtx, region: string, dotted: boolean) {
  const vb = MAP_REGIONS[region] ?? MAP_REGIONS.world;
  const ocean = ctx.style.ocean;
  const wanted = String(ctx.content.highlight ?? '')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const hl = ctx.style.highlightColor || '#f59e0b';

  return (
    <>
      {ocean && ocean !== 'transparent' && (
        <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill={ocean} />
      )}
      {dotted ? (
        WORLD_DOTS.map((_, i) =>
          i % 2 === 0 ? <circle key={i} cx={WORLD_DOTS[i]} cy={WORLD_DOTS[i + 1]} r={2.7} fill={ctx.fill} /> : null
        )
      ) : (
        WORLD_COUNTRIES.map((c) => {
          const on = wanted.includes(c.name.toLowerCase()) || wanted.includes(c.id);
          return (
            <path key={c.id} d={c.d} fill={on ? hl : ctx.fill}
              stroke={ctx.sw > 0 ? ctx.stroke : 'none'} strokeWidth={ctx.sw}
              vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          );
        })
      )}
    </>
  );
}

export const MAP_COUNTRY_NAMES = WORLD_COUNTRIES.map((c) => c.name).sort();

// ── the catalogue ────────────────────────────────────────────────────────

//const shapeBase = { fill: '#2563eb', fill2: '', stroke: '#1e3a8a', strokeWidth: 0, gradientAngle: 135 };
const shapeBase = { fill: '#111827', fill2: '', stroke: '#111827', strokeWidth: 0, gradientAngle: 135 };
const SHAPE_CONTROLS: ElementControl[] = ['fill', 'fill2', 'stroke', 'strokeWidth'];

function shape(
  id: string, label: string, draw: (ctx: DrawCtx) => ReactNode,
  size: [number, number] = [20, 30], extra: Partial<ElementDef> = {}
): ElementDef {
  return {
    id, label, category: 'shapes', widthPercent: size[0], heightPercent: size[1],
    controls: SHAPE_CONTROLS, defaults: { ...shapeBase }, viewBox: '0 0 100 100', fit: 'stretch', draw, ...extra,
  };
}

const mapBase = { fill: '#cbd5e1', stroke: '#ffffff', strokeWidth: 0.6, ocean: 'transparent', highlightColor: '#2563eb' };
function mapEl(id: string, label: string, region: string, dotted: boolean, size: [number, number]): ElementDef {
  const vb = MAP_REGIONS[region];
  return {
    id, label, category: 'maps', widthPercent: size[0], heightPercent: size[1],
    controls: dotted ? ['fill', 'map'] : ['fill', 'stroke', 'strokeWidth', 'map'],
    defaults: { ...mapBase, ...(dotted ? { fill: '#94a3b8' } : {}) },
    viewBox: `${vb[0]} ${vb[1]} ${vb[2]} ${vb[3]}`, fit: 'contain',
    draw: (ctx) => drawMap(ctx, region, dotted),
  };
}

const techDefaults = { fill: '#3b82f6', fill2: '#1e3a8a', stroke: '#93c5fd', strokeWidth: 0 };
function tech(
  id: string, label: string, viewBox: string, size: [number, number],
  draw: (ctx: DrawCtx) => ReactNode, extra: Partial<ElementDef> = {}
): ElementDef {
  return {
    id, label, category: 'technology', widthPercent: size[0], heightPercent: size[1],
    controls: ['fill', 'fill2'], defaults: { ...techDefaults }, viewBox, fit: 'contain', draw, ...extra,
  };
}

function lineEl(id: string, label: string, dash?: string, end?: 'dot' | 'arrow'): ElementDef {
  return shape(id, label, (c) => (
    <>
      <line x1="6" y1="10" x2="94" y2="10" stroke={c.stroke} strokeWidth={Math.max(c.sw, 1)}
        strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
      {end === 'dot' && [6, 94].map((x) => <circle key={x} cx={x} cy="10" r="5" fill={c.stroke} />)}
      {end === 'arrow' && <polygon points="84,3 98,10 84,17" fill={c.stroke} />}
    </>
  ), [30, 6], {
    viewBox: '0 0 100 20', fit: 'contain',
    controls: ['stroke', 'strokeWidth'], defaults: { ...shapeBase, strokeWidth: 3 },
  });
}

export const ELEMENTS: ElementDef[] = [
  // ── Shapes ──
  // Lines
  lineEl('line-dashed', 'Dashed line', '12 7'),
  lineEl('line-dotted', 'Dotted line', '3 5'),
  lineEl('line-dots', 'Dot ends line', undefined, 'dot'),
  lineEl('line-arrow', 'Arrow line', undefined, 'arrow'),
  // Polygons
  shape('shape-octagon', 'Octagon', (c) => poly(c, '30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30')),
  // Stars
  shape('star-4', '4-point star', (c) => poly(c, starPoints(50, 50, 48, 16, 4))),
  shape('star-8', '8-point star', (c) => poly(c, starPoints(50, 50, 48, 34, 8))),
  // Arrows
  shape('arrow-left', 'Left arrow', (c) => poly(c, '96,35 42,35 42,12 4,50 42,88 42,65 96,65')),
  shape('arrow-up', 'Up arrow', (c) => poly(c, '35,96 35,42 12,42 50,4 88,42 65,42 65,96')),
  shape('arrow-down', 'Down arrow', (c) => poly(c, '35,4 65,4 65,58 88,58 50,96 12,58 35,58')),
  // Flowchart
  shape('flow-process', 'Process', (c) => poly(c, '3,15 97,15 97,85 3,85')),
  shape('flow-decision', 'Decision', (c) => poly(c, '50,3 97,50 50,97 3,50')),
  shape('flow-data', 'Data', (c) => poly(c, '22,15 98,15 78,85 2,85')),
  shape('flow-terminator', 'Start / End', (c) => <rect x="3" y="20" width="94" height="60" rx="30" {...sp(c)} />),
  shape('flow-document', 'Document', (c) => <path d="M4 10 H96 V80 C72 62 50 104 4 84 Z" {...sp(c)} />),
  {
    id: 'shape-rectangle', label: 'Rectangle', category: 'shapes', widthPercent: 30, heightPercent: 30,
    controls: [...SHAPE_CONTROLS, 'cornerRadius'], defaults: { ...shapeBase, cornerRadius: 0 },
    viewBox: '0 0 100 100', fit: 'stretch',
    css: (c) => ({ background: cssPaint(c), border: c.sw > 0 ? `${c.sw}px solid ${c.stroke}` : 'none', borderRadius: c.style.cornerRadius ?? 0 }),
  },
  {
    id: 'shape-rounded', label: 'Rounded box', category: 'shapes', widthPercent: 30, heightPercent: 30,
    controls: [...SHAPE_CONTROLS, 'cornerRadius'], defaults: { ...shapeBase, cornerRadius: 24 },
    viewBox: '0 0 100 100', fit: 'stretch',
    css: (c) => ({ background: cssPaint(c), border: c.sw > 0 ? `${c.sw}px solid ${c.stroke}` : 'none', borderRadius: c.style.cornerRadius ?? 24 }),
  },
  {
    id: 'shape-circle', label: 'Circle', category: 'shapes', widthPercent: 20, heightPercent: 40,
    controls: SHAPE_CONTROLS, defaults: { ...shapeBase },
    viewBox: '0 0 100 100', fit: 'stretch',
    css: (c) => ({ background: cssPaint(c), border: c.sw > 0 ? `${c.sw}px solid ${c.stroke}` : 'none', borderRadius: '50%' }),
  },
  {
    id: 'shape-ring', label: 'Ring', category: 'shapes', widthPercent: 20, heightPercent: 40,
    controls: ['fill', 'strokeWidth'], defaults: { ...shapeBase, strokeWidth: 8 },
    viewBox: '0 0 100 100', fit: 'stretch',
    css: (c) => ({ background: 'transparent', border: `${Math.max(c.sw, 1)}px solid ${c.fill}`, borderRadius: '50%' }),
  },
  shape('shape-triangle', 'Triangle', (c) => poly(c, '50,5 96,95 4,95')),
  shape('shape-diamond', 'Diamond', (c) => poly(c, '50,3 97,50 50,97 3,50')),
  shape('shape-pentagon', 'Pentagon', (c) => poly(c, starPoints(50, 54, 46, 46, 5).split(' ').filter((_, i) => i % 2 === 0).join(' '))),
  shape('shape-hexagon', 'Hexagon', (c) => poly(c, '25,5 75,5 98,50 75,95 25,95 2,50')),
  shape('shape-star', 'Star', (c) => poly(c, starPoints(50, 53, 47, 20, 5))),
  shape('shape-arrow', 'Arrow', (c) => poly(c, '4,35 58,35 58,12 96,50 58,88 58,65 4,65'), [25, 25]),
  shape('shape-chevron', 'Chevron', (c) => poly(c, '8,10 60,10 94,50 60,90 8,90 42,50')),
  shape('shape-plus', 'Plus', (c) => poly(c, '35,4 65,4 65,35 96,35 96,65 65,65 65,96 35,96 35,65 4,65 4,35 35,35')),
  shape('shape-heart', 'Heart', (c) => <path d="M50 90 C12 60 4 36 18 20 C30 8 46 14 50 28 C54 14 70 8 82 20 C96 36 88 60 50 90Z" {...sp(c)} />),
  shape('shape-bubble', 'Speech bubble', (c) => <path d="M10 10 H90 Q96 10 96 16 V64 Q96 70 90 70 H42 L24 92 L26 70 H10 Q4 70 4 64 V16 Q4 10 10 10Z" {...sp(c)} />, [25, 35]),
  shape('shape-wave', 'Wave', (c) => <path d="M0 50 C15 20 35 20 50 50 S85 80 100 50 V100 H0 Z" {...sp(c)} />, [100, 20]),
  {
    ...shape('shape-line', 'Line', (c) => (
      <line x1="0" y1="50" x2="100" y2="50" stroke={c.stroke} strokeWidth={Math.max(c.sw, 1)}
        strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    ), [30, 5]),
    controls: ['stroke', 'strokeWidth'],
    defaults: { ...shapeBase, stroke: '#111827', strokeWidth: 4 },
  },

  // ── Technology ──
  {
    ...tech('tech-hero', 'Hero banner (globe)', '0 0 1200 700', [100, 100], (c) => (
      <>
        <defs>
          <linearGradient id={`${c.uid}b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={c.style.bgFrom || '#eef4ff'} />
            <stop offset="0.45" stopColor={c.style.bgMid || '#dbe8ff'} />
            <stop offset="1" stopColor={c.style.bgTo || '#050f2e'} />
          </linearGradient>
        </defs>
        <rect width="1200" height="700" fill={`url(#${c.uid}b)`} />
        {Array.from({ length: 70 }).map((_, i) => {
          const r = rng(i + 3);
          return <circle key={i} cx={560 + r() * 630} cy={10 + r() * 680} r={0.4 + r() * 1.6} fill="#bfdbfe" opacity={0.2 + r() * 0.7} />;
        })}
        {globe(c, 820, 360, 250, true)}
      </>
    ), { fit: 'cover', controls: ['fill', 'fill2', 'bg'], defaults: { fill: '#2563eb', fill2: '#0b1e5b', bgFrom: '#eef4ff', bgMid: '#dbe8ff', bgTo: '#050f2e' } }),
  },
  tech('tech-globe', 'Network globe', '0 0 400 400', [30, 70], (c) => globe(c, 200, 190, 130, true)),
  tech('tech-network', 'Network nodes', '0 0 400 300', [35, 60], (c) => {
    const outer = Array.from({ length: 8 }, (_, i) => [200 + 130 * Math.cos((i * Math.PI) / 4), 150 + 100 * Math.sin((i * Math.PI) / 4)]);
    return (
      <>
        <g stroke={c.fill} strokeOpacity="0.5" strokeWidth="2">
          {outer.map((p, i) => <line key={i} x1="200" y1="150" x2={p[0]} y2={p[1]} />)}
          {outer.map((p, i) => <line key={`r${i}`} x1={p[0]} y1={p[1]} x2={outer[(i + 1) % 8][0]} y2={outer[(i + 1) % 8][1]} strokeOpacity="0.25" />)}
        </g>
        {outer.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="12" fill={c.fill} />)}
        <circle cx="200" cy="150" r="30" fill={c.fill2 || c.fill} />
        <circle cx="200" cy="150" r="12" fill="#fff" />
      </>
    );
  }),
  tech('tech-cloud', 'Cloud', '0 0 400 300', [35, 55], (c) => (
    <>
      <defs>
        <linearGradient id={`${c.uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.fill} /><stop offset="1" stopColor={c.fill2 || c.fill} />
        </linearGradient>
      </defs>
      <path d="M110 220 C60 220 40 160 90 140 C90 90 160 70 195 105 C220 60 300 70 305 130 C355 130 365 220 305 220 Z" fill={`url(#${c.uid}a)`} />
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M200 195 V140 M175 163 L200 138 L225 163" />
      </g>
      <g fill={c.fill} opacity="0.6">
        {[90, 160, 230, 300].map((x) => <circle key={x} cx={x} cy="260" r="7" />)}
      </g>
      <g stroke={c.fill} strokeOpacity="0.4" strokeWidth="2">
        {[90, 160, 230, 300].map((x) => <line key={x} x1={x} y1="253" x2={x} y2="224" />)}
      </g>
    </>
  )),
  tech('tech-chip', 'Processor chip', '0 0 300 300', [25, 45], (c) => (
    <>
      <defs>
        <linearGradient id={`${c.uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.fill} /><stop offset="1" stopColor={c.fill2 || c.fill} />
        </linearGradient>
      </defs>
      <g stroke={c.fill} strokeWidth="8" strokeLinecap="round">
        {[90, 130, 170, 210].flatMap((v) => [
          <line key={`t${v}`} x1={v} y1="30" x2={v} y2="70" />, <line key={`b${v}`} x1={v} y1="230" x2={v} y2="270" />,
          <line key={`l${v}`} x1="30" y1={v} x2="70" y2={v} />, <line key={`r${v}`} x1="230" y1={v} x2="270" y2={v} />,
        ])}
      </g>
      <rect x="60" y="60" width="180" height="180" rx="22" fill={`url(#${c.uid}a)`} />
      <rect x="100" y="100" width="100" height="100" rx="12" fill="none" stroke="#fff" strokeWidth="6" />
      <circle cx="150" cy="150" r="16" fill="#fff" />
    </>
  )),
  tech('tech-server', 'Server rack', '0 0 300 300', [25, 45], (c) => (
    <>
      <defs>
        <linearGradient id={`${c.uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.fill} /><stop offset="1" stopColor={c.fill2 || c.fill} />
        </linearGradient>
      </defs>
      {[40, 120, 200].map((y) => (
        <g key={y}>
          <rect x="40" y={y} width="220" height="64" rx="12" fill={`url(#${c.uid}a)`} />
          <circle cx="75" cy={y + 32} r="7" fill="#86efac" />
          <circle cx="102" cy={y + 32} r="7" fill="#fff" opacity="0.7" />
          <rect x="150" y={y + 26} width="90" height="12" rx="6" fill="#fff" opacity="0.5" />
        </g>
      ))}
    </>
  )),
  tech('tech-shield', 'Secure shield', '0 0 300 300', [22, 45], (c) => (
    <>
      <defs>
        <linearGradient id={`${c.uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.fill} /><stop offset="1" stopColor={c.fill2 || c.fill} />
        </linearGradient>
      </defs>
      <path d="M150 20 L255 58 V140 C255 205 210 255 150 282 C90 255 45 205 45 140 V58 Z" fill={`url(#${c.uid}a)`} />
      <path d="M100 150 L137 187 L205 112" fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )),
  tech('tech-code', 'Code window', '0 0 400 300', [38, 60], (c) => (
    <>
      <defs>
        <linearGradient id={`${c.uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.fill} /><stop offset="1" stopColor={c.fill2 || c.fill} />
        </linearGradient>
      </defs>
      <rect x="20" y="30" width="360" height="240" rx="18" fill={`url(#${c.uid}a)`} />
      <rect x="20" y="30" width="360" height="42" rx="18" fill="#000" opacity="0.2" />
      {['#f87171', '#fbbf24', '#4ade80'].map((col, i) => <circle key={col} cx={50 + i * 24} cy="51" r="7" fill={col} />)}
      <g stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity="0.85">
        <line x1="50" y1="110" x2="150" y2="110" /><line x1="170" y1="110" x2="260" y2="110" />
        <line x1="80" y1="145" x2="200" y2="145" /><line x1="80" y1="180" x2="150" y2="180" />
        <line x1="170" y1="180" x2="310" y2="180" /><line x1="50" y1="215" x2="120" y2="215" />
      </g>
    </>
  )),
  tech('tech-circuit', 'Circuit lines', '0 0 400 300', [40, 60], (c) => {
    const nodes: [number, number][] = [[40, 60], [40, 150], [40, 240], [200, 60], [200, 240], [360, 60], [360, 150], [360, 240]];
    return (
      <>
        <g fill="none" stroke={c.fill} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 60 H120 L160 100 H280 L320 60 H360" />
          <path d="M40 150 H150 L190 190 H250" /><path d="M250 190 L290 150 H360" />
          <path d="M40 240 H100 L140 200" /><path d="M200 60 V100" /><path d="M200 240 V190" /><path d="M200 240 H360" />
        </g>
        {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" fill="#fff" stroke={c.fill2 || c.fill} strokeWidth="5" />)}
      </>
    );
  }),
  tech('tech-dots', 'Dot grid', '0 0 400 300', [35, 50], (c) => (
    <>
      {Array.from({ length: 15 * 11 }).map((_, i) => {
        const x = i % 15, y = Math.floor(i / 15);
        const d = Math.hypot(x - 7, y - 5) / 8.6;
        return <circle key={i} cx={20 + x * 27} cy={20 + y * 26} r={Math.max(2.5, 7 * (1 - d))} fill={d > 0.55 ? c.fill2 || c.fill : c.fill} opacity={Math.max(0.15, 1 - d)} />;
      })}
    </>
  )),
  tech('tech-orb', 'Glow orb', '0 0 300 300', [25, 50], (c) => (
    <>
      <defs>
        <radialGradient id={`${c.uid}a`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="0.25" stopColor={c.fill} />
          <stop offset="1" stopColor={c.fill2 || c.fill} />
        </radialGradient>
        <radialGradient id={`${c.uid}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor={c.fill} stopOpacity="0.55" /><stop offset="1" stopColor={c.fill} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="150" cy="150" r="145" fill={`url(#${c.uid}g)`} />
      <circle cx="150" cy="150" r="90" fill={`url(#${c.uid}a)`} />
      <ellipse cx="150" cy="150" rx="125" ry="36" fill="none" stroke={c.fill} strokeOpacity="0.6" strokeWidth="3" transform="rotate(-20 150 150)" />
    </>
  )),

  // ── Maps ──
  mapEl('map-world', 'World map', 'world', false, [60, 70]),
  mapEl('map-world-dots', 'World (dots)', 'world', true, [60, 70]),
  mapEl('map-india', 'India', 'india', false, [30, 70]),
  mapEl('map-usa', 'USA', 'usa', false, [45, 55]),
  mapEl('map-europe', 'Europe', 'europe', false, [35, 70]),
  mapEl('map-asia', 'Asia', 'asia', false, [50, 70]),
  mapEl('map-africa', 'Africa', 'africa', false, [35, 75]),
];

export const ELEMENT_CATEGORIES: { id: ElementCategory; label: string }[] = [
  { id: 'shapes', label: 'Shapes' },
  { id: 'technology', label: 'Technology' },
  //{ id: 'maps', label: 'Maps' },
];

const BY_ID = new Map(ELEMENTS.map((e) => [e.id, e]));
export const getElement = (id: string | undefined): ElementDef | undefined => (id ? BY_ID.get(id) : undefined);

// Style + size a freshly dropped element starts with.
export function getElementDefaults(id: string): { style: Record<string, any> } {
  const def = getElement(id) ?? ELEMENTS[0];
  return {
    style: {
      xPercent: 5, yPercent: 5,
      widthPercent: def.widthPercent, heightPercent: def.heightPercent,
      opacity: 100, flipH: false, flipV: false,
      ...def.defaults,
    },
  };
}

// ── the drawing component (used on the canvas, in preview and in the panel) ──

export function ElementArt({ def, style, content }: {
  def: ElementDef; style: Record<string, any>; content: Record<string, any>;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = { ...def.defaults, ...style };
  const fill = s.fill ?? '#2563eb';
  const fill2 = s.fill2 ?? '';
  const ctx: DrawCtx = {
    uid, fill, fill2, stroke: s.stroke ?? '#1e3a8a', sw: Number(s.strokeWidth ?? 0),
    paint: fill2 ? `url(#${uid}g)` : fill, style: s, content,
  };

  if (def.css) {
    return <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', ...def.css(ctx) }} />;
  }

  const par = def.fit === 'stretch' ? 'none' : def.fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
  return (
    <svg width="100%" height="100%" viewBox={def.viewBox} preserveAspectRatio={par}
      style={{ display: 'block', overflow: 'hidden' }}>
      {fill2 && def.category === 'shapes' && (
        <defs>
          <linearGradient id={`${uid}g`} gradientTransform={`rotate(${(s.gradientAngle ?? 135) - 90} 0.5 0.5)`}>
            <stop offset="0" stopColor={fill} /><stop offset="1" stopColor={fill2} />
          </linearGradient>
        </defs>
      )}
      {def.draw?.(ctx)}
    </svg>
  );
}

export { WORLD_SIZE };