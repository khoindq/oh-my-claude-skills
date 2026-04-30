// Primitives Reference Data
// Contains all available WF primitives with their props and usage patterns

export interface Primitive {
  name: string;
  category: string;
  description: string;
  props: Prop[];
  usage: string;
  pattern: string;
}

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  default?: any;
  description: string;
}

export interface ColorPalette {
  [key: string]: string;
}

export const WF_COLORS: ColorPalette = {
  ink: '#1f1d1a',        // Primary text
  ink2: '#3a3633',       // Secondary text
  ink3: '#6b6660',       // Muted text
  ink4: '#9b958d',       // Placeholder
  paper: '#fbfaf6',      // Background
  paperLine: '#ebe7df',  // Borders/dividers
  ai: '#7c5cff',         // AI accent (violet)
  aiSoft: '#efeaff',     // AI background
  warn: '#e8a23a',       // Warning
  ok: '#3a8a5f',         // Success
  bad: '#c2483a',        // Error
  hand: "'Caveat', 'Comic Sans MS', cursive",
  head: "'Architects Daughter', 'Caveat', cursive",
  mono: "'JetBrains Mono', ui-monospace, Menlo, monospace",
  body: "'Architects Daughter', system-ui, sans-serif",
};

export const PRIMITIVES: Primitive[] = [
  // Container Primitives
  {
    name: 'SBox',
    category: 'container',
    description: 'Sketchy box, main container with wobbly border',
    props: [
      { name: 'w', type: 'number|string', required: true, description: 'Width in pixels or percent' },
      { name: 'h', type: 'number', required: true, description: 'Height in pixels' },
      { name: 'r', type: 'number', required: false, default: 4, description: 'Border radius' },
      { name: 'fill', type: 'string', required: false, default: "'transparent'", description: 'Background color' },
      { name: 'stroke', type: 'string', required: false, default: 'WF.ink', description: 'Border color' },
      { name: 'sw', type: 'number', required: false, default: 1.6, description: 'Stroke width' },
      { name: 'accent', type: 'string', required: false, description: 'Accent glow color' },
      { name: 'dash', type: 'string', required: false, description: 'Dashed border pattern' },
      { name: 'rough', type: 'number', required: false, default: 0.6, description: 'Sketchy wobble amount' },
      { name: 'style', type: 'object', required: false, description: 'Additional inline styles' },
      { name: 'children', type: 'ReactNode', required: false, description: 'Child content' },
    ],
    usage: 'Main container for any element',
    pattern: `<SBox w={236} h={120} r={4} fill={WF.paper} stroke={WF.ink}>
  <div style={{ position: 'absolute', inset: 0, padding: 12 }}>
    {/* Content */}
  </div>
</SBox>`,
  },
  {
    name: 'DCSection',
    category: 'container',
    description: 'Design canvas section with editable title',
    props: [
      { name: 'id', type: 'string', required: true, description: 'Section identifier' },
      { name: 'title', type: 'string', required: true, description: 'Section title' },
      { name: 'subtitle', type: 'string', required: false, description: 'Section subtitle' },
      { name: 'children', type: 'ReactNode', required: true, description: 'DCArtboard children' },
      { name: 'gap', type: 'number', required: false, default: 48, description: 'Gap between artboards' },
    ],
    usage: 'Wraps artboards in the design canvas',
    pattern: `<DCSection id="home" title="Home" subtitle="Dashboard variants">
  <DCArtboard id="a" label="Variant A" width={1280} height={800}>
    {/* Artboard content */}
  </DCArtboard>
</DCSection>`,
  },
  {
    name: 'DCArtboard',
    category: 'container',
    description: 'Artboard wrapper for design variants',
    props: [
      { name: 'id', type: 'string', required: true, description: 'Artboard identifier' },
      { name: 'label', type: 'string', required: false, description: 'Display label' },
      { name: 'width', type: 'number', required: false, default: 1280, description: 'Artboard width' },
      { name: 'height', type: 'number', required: false, default: 800, description: 'Artboard height' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Screen content' },
    ],
    usage: 'Individual variant in design canvas',
    pattern: `<DCArtboard id="a" label="Variant A" width={1280} height={800}>
  <MyScreen />
</DCArtboard>`,
  },
  {
    name: 'TopBar',
    category: 'container',
    description: 'Application header with logo, breadcrumbs, and right content',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: false, default: 36, description: 'Height' },
      { name: 'title', type: 'string', required: false, default: "'Nova'", description: 'App title' },
      { name: 'env', type: 'string', required: false, default: "'prod'", description: 'Environment (prod/staging/dev)' },
      { name: 'workspace', type: 'string', required: false, description: 'Workspace name' },
      { name: 'breadcrumbs', type: 'string[]', required: false, description: 'Breadcrumb items' },
      { name: 'right', type: 'ReactNode', required: false, description: 'Right side content' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color' },
    ],
    usage: 'Application header bar',
    pattern: `<TopBar w={1280} title="Nova" env="prod" breadcrumbs={['Workspace', 'Pipelines']} right={
  <div>
    <SBtn w={70} h={22}>Settings</SBtn>
  </div>
} />`,
  },
  {
    name: 'CatalogPanel',
    category: 'container',
    description: 'Left sidebar data catalog browser',
    props: [
      { name: 'width', type: 'number', required: false, default: 220, description: 'Panel width' },
      { name: 'height', type: 'number|string', required: true, description: 'Panel height' },
      { name: 'activeTable', type: 'string', required: false, description: 'Currently selected table' },
      { name: 'compact', type: 'boolean', required: false, default: false, description: 'Compact mode' },
      { name: 'showSearch', type: 'boolean', required: false, default: true, description: 'Show search input' },
      { name: 'label', type: 'string', required: false, default: "'CATALOG'", description: 'Panel label' },
    ],
    usage: 'Data catalog sidebar',
    pattern: `<CatalogPanel width={220} height={600} activeTable="gold.fact_sales" />`,
  },

  // Text Primitives
  {
    name: 'H',
    category: 'text',
    description: 'Handwritten text with configurable size and weight',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Text content' },
      { name: 'size', type: 'number', required: false, default: 16, description: 'Font size in pixels' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink', description: 'Text color' },
      { name: 'weight', type: 'number', required: false, default: 400, description: 'Font weight' },
      { name: 'font', type: 'string', required: false, default: 'WF.head', description: 'Font family' },
      { name: 'style', type: 'object', required: false, description: 'Additional styles' },
    ],
    usage: 'Text/headings throughout the UI',
    pattern: `<H size={24} weight={600}>Page Title</H>
<H size={14} color={WF.ink3}>Subtitle text</H>`,
  },
  {
    name: 'AIChip',
    category: 'text',
    description: 'AI feature badge with sparkle icon',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Chip content' },
      { name: 'w', type: 'number', required: false, description: 'Width (auto if not specified)' },
      { name: 'size', type: 'number', required: false, default: 11, description: 'Font size' },
    ],
    usage: 'Mark AI features or suggestions',
    pattern: `<AIChip w={100}>Nova suggestion</AIChip>`,
  },
  {
    name: 'Callout',
    category: 'text',
    description: 'Yellow sticky note style callout',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Callout content' },
      { name: 'w', type: 'number|string', required: true, description: 'Width' },
      { name: 'color', type: 'string', required: false, default: 'WF.warn', description: 'Border color' },
      { name: 'style', type: 'object', required: false, description: 'Additional styles' },
    ],
    usage: 'Notes, tips, or warnings',
    pattern: `<Callout w={300}>💡 Tip: Use indexes for faster queries</Callout>`,
  },

  // Interactive Primitives
  {
    name: 'SBtn',
    category: 'interactive',
    description: 'Sketchy button with fill and stroke options',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Button content' },
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: false, default: 24, description: 'Height' },
      { name: 'fill', type: 'string', required: false, description: 'Background color' },
      { name: 'stroke', type: 'string', required: false, default: 'WF.ink', description: 'Border color' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink', description: 'Text color' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color' },
      { name: 'size', type: 'number', required: false, default: 13, description: 'Font size' },
      { name: 'font', type: 'string', required: false, default: 'WF.head', description: 'Font family' },
      { name: 'style', type: 'object', required: false, description: 'Additional styles' },
    ],
    usage: 'Buttons throughout the UI',
    pattern: `<SBtn w={100} h={28}>Save</SBtn>
<SBtn w={100} h={28} fill={WF.ai} color={WF.paper} stroke={WF.ai}>Ask Nova</SBtn>
<SBtn w={80} h={22} fill={WF.bad} color={WF.paper}>Delete</SBtn>`,
  },
  {
    name: 'Tab',
    category: 'interactive',
    description: 'Tab switcher pill',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Tab label' },
      { name: 'active', type: 'boolean', required: true, description: 'Active state' },
      { name: 'w', type: 'number', required: false, default: 80, description: 'Width' },
      { name: 'h', type: 'number', required: false, default: 22, description: 'Height' },
    ],
    usage: 'Tab navigation',
    pattern: `<Tab active={true} w={100}>Overview</Tab>
<Tab active={false} w={100}>Settings</Tab>`,
  },
  {
    name: 'NavItem',
    category: 'interactive',
    description: 'Sidebar navigation item',
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Nav label' },
      { name: 'active', type: 'boolean', required: false, default: false, description: 'Active state' },
      { name: 'icon', type: 'string', required: false, default: "'·'", description: 'Icon unicode' },
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'indent', type: 'number', required: false, default: 0, description: 'Left indent' },
      { name: 'sparkle', type: 'boolean', required: false, description: 'Show sparkle for AI features' },
      { name: 'color', type: 'string', required: false, description: 'Text color' },
    ],
    usage: 'Sidebar navigation items',
    pattern: `<NavItem icon="⌂" active w={200}>Home</NavItem>
<NavItem icon="▤" w={200}>Projects</NavItem>
<NavItem icon="≡" sparkle w={200}>SQL Editor</NavItem>`,
  },
  {
    name: 'WorkspaceSwitcher',
    category: 'interactive',
    description: 'Environment selector pill (prod/staging/dev)',
    props: [
      { name: 'env', type: 'string', required: false, default: "'prod'", description: 'Environment' },
      { name: 'name', type: 'string', required: false, description: 'Workspace name' },
    ],
    usage: 'Environment/workspace selector in header',
    pattern: `<WorkspaceSwitcher env="prod" name="acme" />`,
  },

  // Visual Primitives
  {
    name: 'Squiggle',
    category: 'visual',
    description: 'Wavy placeholder for content',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: true, description: 'Height' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink4', description: 'Line color' },
      { name: 'density', type: 'number', required: false, default: 4, description: 'Number of lines' },
    ],
    usage: 'Placeholder for content',
    pattern: `<Squiggle w={200} h={40} density={3} />`,
  },
  {
    name: 'XBox',
    category: 'visual',
    description: 'X-pattern placeholder for images/empty boxes',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: true, description: 'Height' },
      { name: 'label', type: 'string', required: false, description: 'Center label' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink4', description: 'X color' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color' },
    ],
    usage: 'Empty state or image placeholder',
    pattern: `<XBox w={100} h={100} label="No data" />`,
  },
  {
    name: 'BarChart',
    category: 'visual',
    description: 'Sketchy bar chart',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: true, description: 'Height' },
      { name: 'bars', type: 'number[]', required: false, description: 'Bar values' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink2', description: 'Bar color' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color' },
    ],
    usage: 'Bar chart visualization',
    pattern: `<BarChart w={300} h={100} bars={[40, 65, 30, 80, 55]} accent={WF.ai} />`,
  },
  {
    name: 'LineChart',
    category: 'visual',
    description: 'Sketchy line chart',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: true, description: 'Height' },
      { name: 'points', type: 'number[]', required: false, description: 'Y-axis values' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink2', description: 'Line color' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color' },
      { name: 'fill', type: 'boolean', required: false, description: 'Fill area under line' },
    ],
    usage: 'Line chart visualization',
    pattern: `<LineChart w={300} h={100} points={[20, 35, 28, 50, 42]} accent={WF.ai} fill={true} />`,
  },
  {
    name: 'Spark',
    category: 'visual',
    description: 'Mini sparkline',
    props: [
      { name: 'w', type: 'number', required: false, default: 70, description: 'Width' },
      { name: 'h', type: 'number', required: false, default: 22, description: 'Height' },
      { name: 'points', type: 'number[]', required: false, description: 'Data points' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink2', description: 'Line color' },
    ],
    usage: 'Tiny trend indicator',
    pattern: `<Spark points={[4, 7, 5, 9, 6]} color={WF.ok} />`,
  },

  // Indicators
  {
    name: 'Sparkle',
    category: 'indicator',
    description: 'AI star/sparkle icon',
    props: [
      { name: 'size', type: 'number', required: false, default: 14, description: 'Icon size in pixels' },
      { name: 'color', type: 'string', required: false, default: 'WF.ai', description: 'Icon color' },
    ],
    usage: 'Mark AI features',
    pattern: `<Sparkle size={16} color={WF.ai} />`,
  },
  {
    name: 'CodeLines',
    category: 'indicator',
    description: 'Code representation with variable-length lines',
    props: [
      { name: 'w', type: 'number', required: true, description: 'Width' },
      { name: 'h', type: 'number', required: true, description: 'Height' },
      { name: 'lines', type: 'number|number[]', required: false, description: 'Number of lines or array of lengths' },
      { name: 'color', type: 'string', required: false, default: 'WF.ink2', description: 'Line color' },
      { name: 'accent', type: 'string', required: false, description: 'Accent color for one line' },
    ],
    usage: 'Code cell representation',
    pattern: `<CodeLines w={300} h={80} lines={5} accent={WF.ai} />`,
  },

  // Decorations
  {
    name: 'SLine',
    category: 'decoration',
    description: 'Sketchy wavy line',
    props: [
      { name: 'w', type: 'number', required: false, default: 100, description: 'Width' },
      { name: 'h', type: 'number', required: false, default: 6, description: 'Height' },
      { name: 'stroke', type: 'string', required: false, default: 'WF.ink', description: 'Line color' },
      { name: 'sw', type: 'number', required: false, default: 1.4, description: 'Stroke width' },
      { name: 'style', type: 'object', required: false, description: 'Additional styles' },
    ],
    usage: 'Wavy underline or divider',
    pattern: `<SLine w={200} stroke={WF.ai} />`,
  },
  {
    name: 'SHr',
    category: 'decoration',
    description: 'Simple horizontal divider',
    props: [
      { name: 'w', type: 'number|string', required: false, default: "'100%'", description: 'Width' },
      { name: 'stroke', type: 'string', required: false, default: 'WF.ink3', description: 'Line color' },
      { name: 'sw', type: 'number', required: false, default: 1, description: 'Stroke width' },
      { name: 'dashed', type: 'boolean', required: false, description: 'Dashed line' },
      { name: 'style', type: 'object', required: false, description: 'Additional styles' },
    ],
    usage: 'Section divider',
    pattern: `<SHr dashed={true} />`,
  },
];

// Primitives by category
export const PRIMITIVES_BY_CATEGORY: Record<string, Primitive[]> = {
  container: PRIMITIVES.filter(p => p.category === 'container'),
  text: PRIMITIVES.filter(p => p.category === 'text'),
  interactive: PRIMITIVES.filter(p => p.category === 'interactive'),
  visual: PRIMITIVES.filter(p => p.category === 'visual'),
  indicator: PRIMITIVES.filter(p => p.category === 'indicator'),
  decoration: PRIMITIVES.filter(p => p.category === 'decoration'),
};

// Get primitive by name
export function getPrimitive(name: string): Primitive | undefined {
  return PRIMITIVES.find(p => p.name === name);
}

// Get all primitive names
export function getPrimitiveNames(): string[] {
  return PRIMITIVES.map(p => p.name);
}

// Get primitives by category
export function getPrimitivesByCategory(category: string): Primitive[] {
  return PRIMITIVES_BY_CATEGORY[category] || [];
}

// Common icon symbols for NavItem
export const NAV_ICONS = {
  home: '⌂',
  project: '▤',
  notebook: '◆',
  sql: '≡',
  pipeline: '◇',
  compute: '◉',
  monitoring: '◈',
  catalog: '◫',
  settings: '⚙',
  search: '⌕',
  plus: '＋',
  arrowDown: '▾',
  arrowRight: '→',
  close: '×',
  check: '✓',
  alert: '⚠',
  info: 'ⓘ',
};

// Common layout templates
export const LAYOUT_TEMPLATES = {
  sidebar: `
<div style={{ display: 'flex', height: '100%' }}>
  {/* Sidebar */}
  <div style={{ width: 200, borderRight: \`1px solid \${WF.paperLine}\` }}>
    {/* NavItems */}
  </div>
  {/* Main */}
  <div style={{ flex: 1, padding: 24 }}>
    {/* Content */}
  </div>
</div>
`,
  topnav: `
<div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
  {/* TopBar */}
  <TopBar w={width} title={title} ... />
  {/* Main */}
  <div style={{ flex: 1, padding: 24 }}>
    {/* Content */}
  </div>
</div>
`,
  dashboard: `
<div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
  <TopBar w={width} ... />
  <div style={{ flex: 1, padding: 24 }}>
    {/* Metrics grid */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
      {/* Metric cards */}
    </div>
    {/* Charts/tables */}
  </div>
</div>
`,
  modal: `
<div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  <SBox w={width} h={height} r={6} fill={WF.paper}>
    <div style={{ position: 'absolute', inset: 0, padding: 20 }}>
      {/* Modal content */}
    </div>
  </SBox>
</div>
`,
  form: `
<div style={{ width: '100%', maxWidth: 500, margin: '0 auto' }}>
  <H size={24} weight={600} style={{ marginBottom: 20 }}>{title}</H>
  {/* Form fields */}
  <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
    <SBtn w={80} h={28}>Cancel</SBtn>
    <SBtn w={80} h={28} fill={WF.ink} color={WF.paper}>Submit</SBtn>
  </div>
</div>
`,
};
