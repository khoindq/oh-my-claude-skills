// HTML Generator - Generates self-contained HTML preview files
import { DesignSpec } from './parser';
import { GeneratedComponent } from './generator-jsx';

export interface HTMLOptions {
  title?: string;
  includeDesignCanvas?: boolean;
  autoOpen?: boolean;
  customStyles?: string;
}

// Generate HTML preview file content
export function generateHTML(spec: DesignSpec, components: GeneratedComponent[], options: HTMLOptions = {}): string {
  const {
    title = `${toTitleCase(spec.name)} — Wireframe`,
    includeDesignCanvas = true,
    customStyles = '',
  } = options;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${escapeHTML(title)}</title>
  <!-- Google Fonts -->
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Architects+Daughter&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
  <style>
    html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; }
    * { box-sizing: border-box; }
    body { font-family: 'Architects Daughter', system-ui, sans-serif; }
    #root { width: 100%; height: 100%; }
    ${customStyles}
  </style>
  <!-- React -->
  <script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>
  <!-- Babel -->
  <script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" integrity="sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y" crossorigin="anonymous"></script>
</head>
<body>
  <div id="root"></div>
  ${generateScriptTags(spec, components, includeDesignCanvas)}
</body>
</html>`;

  return html;
}

// Generate script tags for loading components
function generateScriptTags(spec: DesignSpec, components: GeneratedComponent[], includeDesignCanvas: boolean): string {
  let scripts = '';

  // Load design-canvas.jsx first
  if (includeDesignCanvas) {
    scripts += `  <script type="text/babel" src="../design-canvas.jsx"></script>\n`;
    scripts += `  <script type="text/babel" src="../wf-primitives.jsx"></script>\n`;
  }

  // Load the generated components
  scripts += `  <script type="text/babel">\n`;

  // Combine all component code
  const componentCode = components.map(c => c.code).join('\n\n');

  // Generate the app component
  if (includeDesignCanvas) {
    scripts += `${componentCode}\n\n`;
    scripts += `function App() {\n`;
    scripts += `  return (\n`;
    scripts += `    <DesignCanvas>\n`;
    scripts += `      <DCSection id="${spec.name}" title="${toTitleCase(spec.name)}" subtitle="${spec.variants && spec.variants > 1 ? `${spec.variants} variants` : 'Wireframe'}">\n`;

    components.forEach((comp, i) => {
      const label = spec.variants && spec.variants > 1
        ? `Variant ${String.fromCharCode(65 + i)}`
        : 'Wireframe';
      scripts += `        <DCArtboard id="${String.fromCharCode(97 + i)}" label="${label}" width={${spec.width || 1280}} height={${spec.height || 800}}>\n`;
      scripts += `          <${comp.name} />\n`;
      scripts += `        </DCArtboard>\n`;
    });

    scripts += `      </DCSection>\n`;
    scripts += `    </DesignCanvas>\n`;
    scripts += `  );\n`;
    scripts += `}\n\n`;
    scripts += `const root = ReactDOM.createRoot(document.getElementById('root'));\n`;
    scripts += `root.render(<App/>);\n`;
  } else {
    // Simple render without DesignCanvas
    scripts += `${componentCode}\n\n`;
    scripts += `const root = ReactDOM.createRoot(document.getElementById('root'));\n`;
    scripts += `root.render(<${components[0].name} />);\n`;
  }

  scripts += `  </script>\n`;

  return scripts;
}

// Generate standalone HTML with inline component code
export function generateStandaloneHTML(spec: DesignSpec, components: GeneratedComponent[], options: HTMLOptions = {}): string {
  const {
    title = `${toTitleCase(spec.name)} — Wireframe`,
    customStyles = '',
  } = options;

  // Need to include the primitives inline for standalone
  const primitivesCode = getPrimitivesInline();

  const componentCode = components.map(c => c.code).join('\n\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${escapeHTML(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Architects+Daughter&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
  <style>
    html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; }
    * { box-sizing: border-box; }
    body { font-family: 'Architects Daughter', system-ui, sans-serif; }
    #root { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #f0eee9; }
    ${customStyles}
  </style>
  <script src="https://unpkg.com/react@18.3.1/umd/react.development.js" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" crossorigin="anonymous"></script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
${primitivesCode}

${componentCode}

function App() {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      ${components.map((comp, i) => `
        <div key={${i}} style={{ marginBottom: ${i < components.length - 1 ? 40 : 0} }}>
          <${comp.name} />
        </div>
      `).join('\n      ')}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
  </script>
</body>
</html>`;

  return html;
}

// Get inline primitives code for standalone HTML
function getPrimitivesInline(): string {
  // This is a minimal version of wf-primitives.jsx for standalone preview
  // In production, you'd want to load the actual file
  return `// Minimal WF primitives for standalone preview
const WF = {
  ink: '#1f1d1a', ink2: '#3a3633', ink3: '#6b6660', ink4: '#9b958d',
  paper: '#fbfaf6', paperLine: '#ebe7df',
  ai: '#7c5cff', aiSoft: '#efeaff',
  warn: '#e8a23a', ok: '#3a8a5f', bad: '#c2483a',
  hand: "'Caveat', 'Comic Sans MS', cursive",
  head: "'Architects Daughter', 'Caveat', cursive",
  mono: "'JetBrains Mono', ui-monospace, Menlo, monospace",
  body: "'Architects Daughter', system-ui, sans-serif",
};

function SBox({ w, h, r = 4, fill = 'transparent', stroke = WF.ink, sw = 1.6, style, children }) {
  const id = React.useId();
  return (
    <div style={{ position: 'relative', width: w, height: h, ...style }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <filter id={\`r-\${id}\`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3"/>
            <feDisplacementMap in="SourceGraphic" scale={0.6} />
          </filter>
        </defs>
        <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} filter={\`url(#r-\${id})\`} />
      </svg>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>{children}</div>
    </div>
  );
}

function H({ children, size = 16, color = WF.ink, weight = 400, font = WF.head, style, ...p }) {
  return <div {...p} style={{ fontFamily: font, fontSize: size, color, fontWeight: weight, lineHeight: 1.2, ...style }}>{children}</div>;
}

function SBtn({ children, w, h = 24, fill, stroke = WF.ink, color = WF.ink, size = 13, style }) {
  return (
    <SBox w={w} h={h} fill={fill} stroke={stroke} r={4} sw={1.2} style={{ display: 'inline-block', ...style }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: size, color }}>
        {children}
      </div>
    </SBox>
  );
}

function Sparkle({ size = 14, color = WF.ai }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <g fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round">
        <path d="M8 1.5 L9 6 L13.5 7 L9 8 L8 12.5 L7 8 L2.5 7 L7 6 Z"/>
      </g>
    </svg>
  );
}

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

function TopBar({ w, h = 36, title = 'Nova', breadcrumbs, right, env = 'prod' }) {
  return (
    <div style={{ width: w, height: h, display: 'flex', alignItems: 'center', padding: '0 12px', borderBottom: \`1px solid \${WF.paperLine}\`, background: WF.paper, gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <SBox w={20} h={20} fill={WF.ink} stroke={WF.ink} sw={1} r={4}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: 12, color: WF.paper, fontWeight: 700 }}>N</div>
        </SBox>
        <H size={15} weight={600}>{title}</H>
      </div>
      <span style={{ color: WF.paperLine, fontSize: 16, marginLeft: -2 }}>|</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 24, padding: '0 8px 0 8px', border: \`1px solid \${WF.ink}\`, borderRadius: 12, background: env === 'prod' ? '#fbeae6' : env === 'staging' ? '#fff5d9' : '#e6f3ea', fontFamily: WF.head, fontSize: 11, color: WF.ink }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: env === 'prod' ? WF.bad : env === 'staging' ? WF.warn : WF.ok, border: \`1px solid \${WF.ink}\` }} />
        <span style={{ fontWeight: 600 }}>{env}</span>
      </div>
      {right}
    </div>
  );
}

Object.assign(window, { WF, SBox, H, SBtn, Sparkle, AIChip, TopBar });
`;
}

// Generate README for the preview
export function generatePreviewReadme(spec: DesignSpec): string {
  return `# ${toTitleCase(spec.name)} Wireframe Preview

## Description
${spec.description}

## Specifications
- **Layout**: ${spec.layout || 'custom'}
- **Dimensions**: ${spec.width || 1280}x${spec.height || 800}
- **Variants**: ${spec.variants || 1}
- **AI Features**: ${spec.aiFeatures?.length ? spec.aiFeatures.join(', ') : 'None'}

## How to View
1. Open \`${spec.name}-preview.html\` in any modern browser
2. Use scroll/zoom to navigate the canvas
3. Click on artboards to enter focus mode
4. Use arrow keys to navigate between variants in focus mode

## Files
- \`${spec.name}.jsx\` - React component code
- \`${spec.name}-preview.html\` - Browser preview
- \`wf-primitives.jsx\` - UI primitives
- \`design-canvas.jsx\` - Canvas wrapper

Generated by Design Skill
`;
}

// Utility functions
function toTitleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function escapeHTML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
