// Wireframe primitives — sketchy hand-drawn boxes, lines, icons, text.
// Uses Caveat (handwritten) + Architects Daughter for headings and a
// neutral mono for code-ish text. Light color accents for AI moments.

const WF = {
  ink: '#1f1d1a',
  ink2: '#3a3633',
  ink3: '#6b6660',
  ink4: '#9b958d',
  paper: '#fbfaf6',
  paperLine: '#ebe7df',
  ai: '#7c5cff',          // violet — AI accent
  aiSoft: '#efeaff',
  warn: '#e8a23a',
  ok: '#3a8a5f',
  bad: '#c2483a',
  hand: "'Caveat', 'Comic Sans MS', cursive",
  head: "'Architects Daughter', 'Caveat', cursive",
  mono: "'JetBrains Mono', ui-monospace, Menlo, monospace",
  body: "'Architects Daughter', system-ui, sans-serif",
};

// Sketchy SVG box — slightly wobbly stroke using a filter.
// Use as a background; pass children content positioned absolutely or in flex.
function SBox({ w, h, fill = 'transparent', stroke = WF.ink, sw = 1.6, dash, r = 4, rough = 0.6, style, children, accent }) {
  const id = React.useId();
  const path = roundRectPath(0.5, 0.5, w - 1, h - 1, r);
  return (
    <div style={{ position: 'relative', width: w, height: h, ...style }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <filter id={`r-${id}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3"/>
            <feDisplacementMap in="SourceGraphic" scale={rough} />
          </filter>
        </defs>
        <path d={path} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} filter={`url(#r-${id})`} strokeLinejoin="round"/>
        {accent && <path d={path} fill="none" stroke={accent} strokeWidth="2.4" filter={`url(#r-${id})`} opacity="0.18" />}
      </svg>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>{children}</div>
    </div>
  );
}

function roundRectPath(x, y, w, h, r) {
  r = Math.min(r, w/2, h/2);
  return `M${x+r},${y} L${x+w-r},${y} Q${x+w},${y} ${x+w},${y+r} L${x+w},${y+h-r} Q${x+w},${y+h} ${x+w-r},${y+h} L${x+r},${y+h} Q${x},${y+h} ${x},${y+h-r} L${x},${y+r} Q${x},${y} ${x+r},${y} Z`;
}

// Sketchy line — squiggly underline, divider, etc.
function SLine({ w = 100, h = 6, stroke = WF.ink, sw = 1.4, style }) {
  const id = React.useId();
  // gentle wave
  const path = `M2,${h/2} Q${w*0.25},${h*0.2} ${w*0.5},${h/2} T ${w-2},${h/2}`;
  return (
    <svg width={w} height={h} style={{ display: 'block', ...style }}>
      <defs>
        <filter id={`l-${id}`}><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="0.6"/></filter>
      </defs>
      <path d={path} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" filter={`url(#l-${id})`}/>
    </svg>
  );
}

// Simple straight sketchy line
function SHr({ w = '100%', stroke = WF.ink3, sw = 1, dashed, style }) {
  return <div style={{ width: w, height: 0, borderTop: `${sw}px ${dashed ? 'dashed' : 'solid'} ${stroke}`, ...style }} />;
}

// Handwritten text block
function H({ children, size = 16, color = WF.ink, weight = 400, font = WF.head, style, ...p }) {
  return <div {...p} style={{ fontFamily: font, fontSize: size, color, fontWeight: weight, lineHeight: 1.2, ...style }}>{children}</div>;
}

// Squiggly placeholder (for images / charts)
function Squiggle({ w, h, color = WF.ink4, density = 4 }) {
  const id = React.useId();
  const lines = [];
  for (let i = 0; i < density; i++) {
    const y = (h / (density + 1)) * (i + 1);
    lines.push(`M4,${y} Q${w*0.25},${y - 6} ${w*0.5},${y} T${w-4},${y}`);
  }
  return (
    <svg width={w} height={h}>
      <defs>
        <filter id={`sq-${id}`}><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="0.8"/></filter>
      </defs>
      <g filter={`url(#sq-${id})`} stroke={color} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7">
        {lines.map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  );
}

// X-pattern placeholder (image/empty box)
function XBox({ w, h, label, color = WF.ink4, accent }) {
  const id = React.useId();
  return (
    <SBox w={w} h={h} stroke={color} sw={1.2} accent={accent}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
        <defs><filter id={`x-${id}`}><feTurbulence baseFrequency="0.04" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="0.6"/></filter></defs>
        <g filter={`url(#x-${id})`} stroke={color} strokeWidth="1" opacity="0.5">
          <line x1="0" y1="0" x2={w} y2={h}/>
          <line x1={w} y1="0" x2="0" y2={h}/>
        </g>
      </svg>
      {label && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.mono, fontSize: 11, color: color, background: 'rgba(251,250,246,0.7)', padding: '2px 6px', alignSelf: 'center', maxWidth: '80%', margin: 'auto', height: 'fit-content' }}>{label}</div>}
    </SBox>
  );
}

// Sketchy bar / line chart
function BarChart({ w, h, bars = [40, 65, 30, 80, 55, 70, 45], color = WF.ink2, accent }) {
  const id = React.useId();
  const max = Math.max(...bars);
  const bw = (w - 16) / bars.length - 4;
  return (
    <svg width={w} height={h}>
      <defs><filter id={`bc-${id}`}><feTurbulence baseFrequency="0.03" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="0.5"/></filter></defs>
      <g filter={`url(#bc-${id})`}>
        <line x1="8" y1={h-12} x2={w-4} y2={h-12} stroke={WF.ink3} strokeWidth="1"/>
        {bars.map((v, i) => {
          const bh = (v / max) * (h - 24);
          const x = 8 + i * (bw + 4);
          return <rect key={i} x={x} y={h-12-bh} width={bw} height={bh} fill={accent || color} opacity={accent ? 0.55 : 0.75} stroke={WF.ink} strokeWidth="0.8"/>;
        })}
      </g>
    </svg>
  );
}

function LineChart({ w, h, points, color = WF.ink2, accent, fill }) {
  const id = React.useId();
  const pts = points || [20, 35, 28, 50, 42, 65, 55, 75, 70, 85];
  const max = Math.max(...pts);
  const dx = (w - 20) / (pts.length - 1);
  const path = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${10 + i*dx},${h-10 - (v/max)*(h-20)}`).join(' ');
  const fillPath = path + ` L${10 + (pts.length-1)*dx},${h-10} L10,${h-10} Z`;
  return (
    <svg width={w} height={h}>
      <defs><filter id={`lc-${id}`}><feTurbulence baseFrequency="0.025" numOctaves="2" seed="13"/><feDisplacementMap in="SourceGraphic" scale="0.5"/></filter></defs>
      <g filter={`url(#lc-${id})`}>
        <line x1="10" y1={h-10} x2={w-10} y2={h-10} stroke={WF.ink3} strokeWidth="0.8"/>
        <line x1="10" y1="6" x2="10" y2={h-10} stroke={WF.ink3} strokeWidth="0.8"/>
        {fill && <path d={fillPath} fill={accent || color} opacity="0.15"/>}
        <path d={path} fill="none" stroke={accent || color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </svg>
  );
}

// Sparkline
function Spark({ w = 70, h = 22, points, color = WF.ink2 }) {
  const pts = points || [4, 7, 5, 9, 6, 11, 8, 13, 10, 14];
  const max = Math.max(...pts), min = Math.min(...pts);
  const dx = w / (pts.length - 1);
  const path = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${i*dx},${h - ((v-min)/(max-min || 1))*(h-2) - 1}`).join(' ');
  return <svg width={w} height={h}><path d={path} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>;
}

// Hand-drawn "AI sparkle" icon — used to mark AI moments
function Sparkle({ size = 14, color = WF.ai }) {
  const id = React.useId();
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <defs><filter id={`sp-${id}`}><feTurbulence baseFrequency="0.04" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="0.5"/></filter></defs>
      <g filter={`url(#sp-${id})`} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round">
        <path d="M8 1.5 L9 6 L13.5 7 L9 8 L8 12.5 L7 8 L2.5 7 L7 6 Z"/>
        <path d="M13 12 L13.4 13.4 L14.8 13.8 L13.4 14.2 L13 15.6 L12.6 14.2 L11.2 13.8 L12.6 13.4 Z"/>
      </g>
    </svg>
  );
}

// Text "button" (sketchy)
function SBtn({ children, w, h = 24, fill, stroke = WF.ink, color = WF.ink, accent, size = 13, style, font = WF.head }) {
  return (
    <SBox w={w} h={h} fill={fill} stroke={stroke} accent={accent} r={4} sw={1.2} style={{ display: 'inline-block', ...style }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontSize: size, color, gap: 4 }}>
        {children}
      </div>
    </SBox>
  );
}

// Tab/pill
function Tab({ children, active, w = 80, h = 22 }) {
  return (
    <SBox w={w} h={h} fill={active ? WF.ink : 'transparent'} stroke={WF.ink} sw={1.2} r={3} style={{ display: 'inline-block' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: 12, color: active ? WF.paper : WF.ink }}>{children}</div>
    </SBox>
  );
}

// Sidebar item row
function NavItem({ children, active, icon = '·', w, indent = 0, sparkle, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px', paddingLeft: 10 + indent, background: active ? 'rgba(31,29,26,0.07)' : 'transparent', borderLeft: active ? `2px solid ${WF.ink}` : '2px solid transparent', width: w, fontFamily: WF.head, fontSize: 13, color: color || WF.ink2 }}>
      <span style={{ width: 14, textAlign: 'center', fontSize: 12, color: WF.ink3 }}>{icon}</span>
      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{children}</span>
      {sparkle && <Sparkle size={11} />}
    </div>
  );
}

// Workspace switcher pill — persistent prod/dev/staging selector
function WorkspaceSwitcher({ env = 'prod', name }) {
  const cfg = {
    prod:    { label: 'prod',    dot: WF.bad,  bg: '#fbeae6' },
    staging: { label: 'staging', dot: WF.warn, bg: '#fff5d9' },
    dev:     { label: 'dev',     dot: WF.ok,   bg: '#e6f3ea' },
  }[env] || { label: env, dot: WF.ink3, bg: WF.paperAlt };
  const display = name || (env === 'prod' ? 'acme · prod' : env === 'staging' ? 'acme · staging' : 'acme · dev');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 24, padding: '0 8px 0 8px', border: `1px solid ${WF.ink}`, borderRadius: 12, background: cfg.bg, fontFamily: WF.head, fontSize: 11, color: WF.ink, cursor: 'pointer' }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot, border: `1px solid ${WF.ink}` }} />
      <span style={{ fontWeight: 600 }}>{display}</span>
      <span style={{ padding: '1px 5px', borderRadius: 3, background: WF.paper, border: `1px solid ${WF.ink2}`, fontSize: 9, letterSpacing: 0.4, textTransform: 'uppercase', color: WF.ink2 }}>{cfg.label}</span>
      <span style={{ color: WF.ink3, fontSize: 10, marginLeft: 1 }}>▾</span>
    </div>
  );
}

// Generic chrome — top app bar
function TopBar({ w, h = 36, title = 'Nova', breadcrumbs, right, accent, env = 'prod', workspace }) {
  return (
    <div style={{ width: w, height: h, display: 'flex', alignItems: 'center', padding: '0 12px', borderBottom: `1px solid ${WF.paperLine}`, background: WF.paper, gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <SBox w={20} h={20} fill={accent || WF.ink} stroke={WF.ink} sw={1} r={4}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: 12, color: WF.paper, fontWeight: 700 }}>N</div>
        </SBox>
        <H size={15} weight={600}>{title}</H>
      </div>
      <span style={{ color: WF.paperLine, fontSize: 16, marginLeft: -2 }}>|</span>
      <WorkspaceSwitcher env={env} name={workspace} />
      {breadcrumbs && <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: WF.head, fontSize: 12, color: WF.ink3, marginLeft: 4 }}>{breadcrumbs.map((b, i) => <React.Fragment key={i}>{i > 0 && <span>/</span>}<span style={{ color: i === breadcrumbs.length - 1 ? WF.ink : WF.ink3 }}>{b}</span></React.Fragment>)}</div>}
      <div style={{ flex: 1 }} />
      {right}
    </div>
  );
}

// AI chip / pill (used to mark AI features)
function AIChip({ children, size = 11, w }) {
  return (
    <SBox w={w} h={18} fill={WF.aiSoft} stroke={WF.ai} sw={1} r={9} style={{ display: 'inline-block' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontFamily: WF.head, fontSize: size, color: WF.ai, padding: '0 8px' }}>
        <Sparkle size={10}/>
        {children}
      </div>
    </SBox>
  );
}

// Loose post-it note feel (yellow callout)
function Callout({ children, w, color = WF.warn, style }) {
  return (
    <div style={{ width: w, padding: '6px 10px', background: '#fff8e0', border: `1px dashed ${color}`, fontFamily: WF.hand, fontSize: 14, color: WF.ink2, borderRadius: 3, ...style }}>{children}</div>
  );
}

// Code-ish lines — for notebook cells
function CodeLines({ w, h, lines, color = WF.ink2, accent }) {
  const id = React.useId();
  const cnt = lines || 5;
  const arr = Array.isArray(cnt) ? cnt : Array.from({ length: cnt }, () => 0.4 + Math.random() * 0.5);
  return (
    <svg width={w} height={h}>
      <defs><filter id={`cl-${id}`}><feTurbulence baseFrequency="0.04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="0.4"/></filter></defs>
      <g filter={`url(#cl-${id})`} stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
        {arr.map((r, i) => {
          const y = 8 + i * (h - 16) / Math.max(arr.length - 1, 1);
          const indent = (i % 3 === 0 ? 0 : i % 3 === 1 ? 16 : 28);
          return <line key={i} x1={6 + indent} y1={y} x2={6 + indent + (w - 18 - indent) * r} y2={y} stroke={accent && i === Math.floor(arr.length/2) ? accent : color}/>;
        })}
      </g>
    </svg>
  );
}

// Reusable left-side Data Catalog browser — appears in Notebook & SQL contexts
function CatalogPanel({ width = 220, height, activeTable, compact, showSearch = true, label = 'CATALOG' }) {
  const tree = [
    { n: 'main', open: true, kids: [
      { n: 'bronze', open: false, kids: [{ n: 'orders_raw' }, { n: 'events' }, { n: 'logs' }] },
      { n: 'silver', open: true, kids: [{ n: 'orders_clean' }, { n: 'customers' }, { n: 'sessions' }] },
      { n: 'gold', open: true, kids: [{ n: 'fact_sales' }, { n: 'dim_customer' }, { n: 'dim_product' }] },
    ]},
    { n: 'staging', open: false, kids: [] },
    { n: 'sandbox_sam', open: false, kids: [] },
  ];
  const rowH = compact ? 20 : 22;
  return (
    <div style={{ width, height, borderRight: `1px solid ${WF.paperLine}`, padding: compact ? 10 : 12, background: '#fbfaf4', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <H size={10} color={WF.ink3} font={WF.head} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>◫ {label}</H>
        <span style={{ fontFamily: WF.head, fontSize: 11, color: WF.ink3, cursor: 'pointer' }}>+</span>
      </div>
      {showSearch && (
        <SBox w={width - (compact ? 20 : 24)} h={22} r={3} style={{ marginBottom: 8 }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 8px', fontFamily: WF.head, fontSize: 11, color: WF.ink3, gap: 6 }}>
            <span>⌕</span>find a table…
          </div>
        </SBox>
      )}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {tree.map(c => (
          <div key={c.n}>
            <div style={{ height: rowH, display: 'flex', alignItems: 'center', gap: 4, padding: '0 4px', fontFamily: WF.head, fontSize: 12, fontWeight: 600 }}>
              <span style={{ color: WF.ink3, fontSize: 10, width: 10 }}>{c.open ? '▾' : '▸'}</span>
              <span style={{ color: WF.ink3 }}>⌂</span>
              <span>{c.n}</span>
            </div>
            {c.open && c.kids.map(s => (
              <div key={s.n}>
                <div style={{ height: rowH, display: 'flex', alignItems: 'center', gap: 4, padding: '0 4px 0 16px', fontFamily: WF.head, fontSize: 11, color: WF.ink2 }}>
                  <span style={{ color: WF.ink3, fontSize: 10, width: 10 }}>{s.open ? '▾' : '▸'}</span>
                  <span style={{ color: WF.ink3 }}>▤</span>
                  <span>{s.n}</span>
                </div>
                {s.open && s.kids && s.kids.map(t => {
                  const active = activeTable && (activeTable === t.n || activeTable === `${c.n}.${s.n}.${t.n}`);
                  return (
                    <div key={t.n} style={{ height: rowH, display: 'flex', alignItems: 'center', gap: 4, padding: '0 4px 0 30px', fontFamily: WF.mono, fontSize: 11, color: active ? WF.ink : WF.ink2, background: active ? 'rgba(31,29,26,0.08)' : 'transparent', borderLeft: active ? `2px solid ${WF.ink}` : '2px solid transparent' }}>
                      <span style={{ color: WF.ink3 }}>◫</span>
                      <span>{t.n}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px dashed ${WF.paperLine}`, fontFamily: WF.head, fontSize: 10, color: WF.ink3, display: 'flex', alignItems: 'center', gap: 5 }}>
        <Sparkle size={10}/>Ask catalog…
      </div>
    </div>
  );
}

Object.assign(window, { WF, SBox, SLine, SHr, H, Squiggle, XBox, BarChart, LineChart, Spark, Sparkle, SBtn, Tab, NavItem, TopBar, WorkspaceSwitcher, AIChip, Callout, CodeLines, CatalogPanel });
