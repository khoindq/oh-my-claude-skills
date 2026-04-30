// JSX Generator - Generates React JSX components from DesignSpec
import { DesignSpec, UIElement, LayoutType } from './parser';

export interface GenerationOptions {
  includeComments?: boolean;
  includeAccessibility?: boolean;
  indent?: string;
}

export interface GeneratedComponent {
  name: string;
  code: string;
  imports: string[];
}

// Generate JSX code for a single component
export function generateComponent(spec: DesignSpec, variantIndex: number = 0, options: GenerationOptions = {}): GeneratedComponent {
  const {
    name,
    width = 1280,
    height = 800,
    layout = 'sidebar',
    elements = [],
    aiFeatures = [],
    accessibility = 'standard',
  } = spec;

  const componentName = toPascalCase(name) + (spec.variants && spec.variants > 1 ? String.fromCharCode(65 + variantIndex) : '');
  const indent = options.indent || '  ';
  const includeComments = options.includeComments !== false;
  const includeA11y = options.includeAccessibility !== false;

  let code = '';
  const imports: string[] = [];

  // Add comment header
  if (includeComments) {
    code += `// ${componentName} — ${spec.description}\n`;
    code += `// Layout: ${layout} | Variant ${variantIndex + 1}\n`;
    code += `// Dimensions: ${width}x${height}\n\n`;
  }

  // Add constants
  const widthConst = toSnakeCase(name).toUpperCase() + '_W';
  const heightConst = toSnakeCase(name).toUpperCase() + '_H';
  code += `const ${widthConst} = ${width}, ${heightConst} = ${height};\n\n`;

  // Start component function
  code += `function ${componentName}() {\n`;
  code += `${indent}return (\n`;

  // Generate the component body
  const body = generateBody(spec, variantIndex, {
    indent: indent + indent,
    includeA11y,
    includeComments,
  });

  code += body;
  code += `\n${indent});\n`;
  code += `}\n\n`;

  // Export the component
  code += `Object.assign(window, { ${componentName}, ${widthConst}, ${heightConst} });\n`;

  return {
    name: componentName,
    code,
    imports,
  };
}

// Generate the component body based on layout and elements
function generateBody(spec: DesignSpec, variantIndex: number, options: any): string {
  const { layout, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;

  switch (layout) {
    case 'sidebar':
      return generateSidebarLayout(spec, variantIndex, options);
    case 'topnav':
      return generateTopNavLayout(spec, variantIndex, options);
    case 'dashboard':
      return generateDashboardLayout(spec, variantIndex, options);
    case 'modal':
      return generateModalLayout(spec, variantIndex, options);
    case 'form':
      return generateFormLayout(spec, variantIndex, options);
    default:
      return generateCustomLayout(spec, variantIndex, options);
  }
}

// Generate sidebar layout
function generateSidebarLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  const { name, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;
  const hasNav = elements.some(e => e.type === 'nav');
  const hasForm = elements.some(e => e.type === 'form');

  let lines: string[] = [];

  lines.push(`${indent}<div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', fontFamily: WF.body, color: WF.ink }}>`);

  // Sidebar
  lines.push(`${indent}  {/* Sidebar */}`);
  lines.push(`${indent}  <div style={{ width: 200, borderRight: \`1px solid \${WF.paperLine}\`, padding: '14px 0' }}>`);

  // Logo/brand
  lines.push(`${indent}    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px 16px' }}>`);
  lines.push(`${indent}      <SBox w={22} h={22} fill={WF.ink} r={5}>`);
  lines.push(`${indent}        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: 13, color: WF.paper, fontWeight: 700 }}>N</div>`);
  lines.push(`${indent}      </SBox>`);
  lines.push(`${indent}      <H size={17} weight={600}>Nova</H>`);
  lines.push(`${indent}    </div>`);

  // AI button if AI features
  if (aiFeatures.length > 0) {
    lines.push(`${indent}    <SBtn w={172} h={28} fill={WF.aiSoft} stroke={WF.ai} accent={WF.ai} color={WF.ai} style={{ margin: '0 14px 12px' }}>`);
    lines.push(`${indent}      <Sparkle size={12} /> Ask Nova`);
    lines.push(`${indent}    </SBtn>`);
  }

  // Navigation items
  if (hasNav) {
    lines.push(`${indent}    <div style={{ padding: '4px 0' }}>`);
    lines.push(`${indent}      <NavItem icon="⌂" active w={200}>${toTitleCase(name)}</NavItem>`);
    lines.push(`${indent}      <NavItem icon="▤" w={200}>Projects</NavItem>`);
    lines.push(`${indent}      <NavItem icon="≡" w={200}>${hasForm ? 'Settings' : 'Queries'}</NavItem>`);
    lines.push(`${indent}    </div>`);
  } else {
    lines.push(`${indent}    <div style={{ padding: '4px 0' }}>`);
    lines.push(`${indent}      <NavItem icon="⌂" active w={200}>${toTitleCase(name)}</NavItem>`);
    lines.push(`${indent}      <NavItem icon="▤" w={200}>Projects</NavItem>`);
    lines.push(`${indent}      <NavItem icon="◇" w={200}>Pipelines</NavItem>`);
    lines.push(`${indent}      <NavItem icon="◫" w={200}>Catalog</NavItem>`);
    lines.push(`${indent}    </div>`);
  }

  lines.push(`${indent}  </div>`);

  // Main content area
  lines.push(`${indent}  {/* Main Content */}`);
  lines.push(`${indent}  <div style={{ flex: 1, padding: '24px 36px', overflow: 'hidden' }}>`);
  lines.push(`${indent}    <H size={28} weight={600}>${toTitleCase(name)}</H>`);

  // Add elements based on what was requested
  if (elements.some(e => e.type === 'search')) {
    lines.push(`${indent}    <SBox w={600} h={40} r={6} style={{ marginTop: 20 }}>`);
    lines.push(`${indent}      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: WF.head, color: WF.ink3, fontSize: 14, gap: 10 }}>`);
    lines.push(`${indent}        <span>⌕</span><span>Search...</span>`);
    lines.push(`${indent}      </div>`);
    lines.push(`${indent}    </SBox>`);
  }

  // Cards
  if (elements.some(e => e.type === 'card')) {
    lines.push(`${indent}    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 24 }}>`);
    for (let i = 0; i < 4; i++) {
      lines.push(`${indent}      <SBox w={236} h={120} r={4}>`);
      lines.push(`${indent}        <div style={{ position: 'absolute', inset: 0, padding: 14 }}>`);
      lines.push(`${indent}          <H size={12} color={WF.ink3} font={WF.head}>METRIC ${i + 1}</H>`);
      lines.push(`${indent}          <H size={32} weight={600} style={{ marginTop: 4 }}>${Math.floor(Math.random() * 1000)}</H>`);
      lines.push(`${indent}          <H size={12} color={WF.ok} style={{ marginTop: 4 }}>+12% this week</H>`);
      lines.push(`${indent}        </div>`);
      lines.push(`${indent}      </SBox>`);
    }
    lines.push(`${indent}    </div>`);
  }

  // Table
  if (elements.some(e => e.type === 'table')) {
    lines.push(generateTableElement(indent + '    ', aiFeatures));
  }

  // Form
  if (hasForm) {
    lines.push(generateFormElement(indent + '    ', aiFeatures));
  }

  lines.push(`${indent}  </div>`);
  lines.push(`${indent}</div>`);

  return lines.join('\n');
}

// Generate top navigation layout
function generateTopNavLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  const { name, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;

  let lines: string[] = [];

  lines.push(`${indent}<div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>`);

  // Top bar
  lines.push(`${indent}  <TopBar`);
  lines.push(`${indent}    w={${width}}`);
  lines.push(`${indent}    title="Nova"`);
  lines.push(`${indent}    env="prod"`);
  lines.push(`${indent}    breadcrumbs={['Workspace', '${toTitleCase(name)}']}`);
  lines.push(`${indent}    right={`);
  lines.push(`${indent}      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>`);
  lines.push(`${indent}        <SBox w={28} h={22} r={11} fill={WF.ink}>`);
  lines.push(`${indent}          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', color: WF.paper, fontSize: 11, fontFamily: WF.head }}>S</div>`);
  lines.push(`${indent}        </SBox>`);
  lines.push(`${indent}      </div>`);
  lines.push(`${indent}    }`);
  lines.push(`${indent}    accent={WF.ai}`);
  lines.push(`${indent}  />`);

  // Main content
  lines.push(`${indent}  <div style={{ flex: 1, padding: 24 }}>`);
  lines.push(`${indent}    <H size={28} weight={600}>${toTitleCase(name)}</H>`);

  // Add elements
  if (elements.some(e => e.type === 'card')) {
    lines.push(`${indent}    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginTop: 24 }}>`);
    for (let i = 0; i < 3; i++) {
      lines.push(`${indent}      <SBox w="100%" h={180} r={6}>`);
      lines.push(`${indent}        <div style={{ position: 'absolute', inset: 0, padding: 16 }}>`);
      lines.push(`${indent}          <H size={18} weight={600}>Card ${i + 1}</H>`);
      lines.push(`${indent}          <H size={13} color={WF.ink3} style={{ marginTop: 8, lineHeight: 1.5 }}>Description text goes here with some details about this card.</H>`);
      lines.push(`${indent}        </div>`);
      lines.push(`${indent}      </SBox>`);
    }
    lines.push(`${indent}    </div>`);
  }

  if (elements.some(e => e.type === 'table')) {
    lines.push(generateTableElement(indent + '    ', aiFeatures));
  }

  lines.push(`${indent}  </div>`);
  lines.push(`${indent}</div>`);

  return lines.join('\n');
}

// Generate dashboard layout
function generateDashboardLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  const { name, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;

  let lines: string[] = [];

  lines.push(`${indent}<div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>`);

  // Top bar
  lines.push(`${indent}  <TopBar w={${width}} title="${toTitleCase(name)}" env="prod" />`);

  // Main dashboard area
  lines.push(`${indent}  <div style={{ flex: 1, padding: '24px 36px', overflow: 'hidden' }}>`);

  // Header
  lines.push(`${indent}    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>`);
  lines.push(`${indent}      <H size={28} weight={600}>${toTitleCase(name)}</H>`);
  lines.push(`${indent}      <div style={{ display: 'flex', gap: 8 }}>`);
  lines.push(`${indent}        <SBtn w={100} h={28}>+ New Item</SBtn>`);
  lines.push(`${indent}      </div>`);
  lines.push(`${indent}    </div>`);

  // Metrics cards
  lines.push(`${indent}    <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>`);
  const metrics = [
    { l: 'Total', v: '1,284', c: WF.ok },
    { l: 'Active', v: '234', c: WF.ai },
    { l: 'Pending', v: '45', c: WF.warn },
    { l: 'Failed', v: '12', c: WF.bad },
  ];
  metrics.forEach(m => {
    lines.push(`${indent}      <SBox w={236} h={92} r={4}>`);
    lines.push(`${indent}        <div style={{ position: 'absolute', inset: 0, padding: 12 }}>`);

    if (m.c === WF.ai && aiFeatures.length > 0) {
      lines.push(`${indent}          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Sparkle size={10}/><H size={12} color={WF.ai} font={WF.head}>AI INSIGHT</H></div>`);
    } else {
      lines.push(`${indent}          <H size={12} color={WF.ink3} font={WF.head}>${m.l}</H>`);
    }
    lines.push(`${indent}          <H size={28} weight={600} style={{ marginTop: 4 }}>${m.v}</H>`);
    lines.push(`${indent}          <H size={12} color={m.c} style={{ marginTop: 4 }}>Updated just now</H>`);
    lines.push(`${indent}        </div>`);
    lines.push(`${indent}      </SBox>`);
  });
  lines.push(`${indent}    </div>`);

  // Chart
  if (elements.some(e => e.type === 'chart')) {
    lines.push(`${indent}    <SBox w="100%" h={200} r={4} style={{ marginBottom: 24 }}>`);
    lines.push(`${indent}      <div style={{ position: 'absolute', inset: 0, padding: 14 }}>`);

    if (aiFeatures.length > 0) {
      lines.push(`${indent}        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>`);

      lines.push(`${indent}          <H size={15} weight={600}>Trends</H>`);
      lines.push(`${indent}          <AIChip w={100}><Sparkle size={10}/> AI analyzed</AIChip>`);
      lines.push(`${indent}        </div>`);
    } else {
      lines.push(`${indent}        <H size={15} weight={600} style={{ marginBottom: 10 }}>Trends</H>`);
    }
    lines.push(`${indent}        <LineChart w="100%" h={140} points={[20, 35, 28, 50, 42, 65, 55, 75]} accent={WF.ai} fill={true} />`);
    lines.push(`${indent}      </div>`);
    lines.push(`${indent}    </SBox>`);
  }

  // Table
  if (elements.some(e => e.type === 'table')) {
    lines.push(generateTableElement(indent + '    ', aiFeatures));
  }

  lines.push(`${indent}  </div>`);
  lines.push(`${indent}</div>`);

  return lines.join('\n');
}

// Generate modal layout
function generateModalLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  const { name, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;

  let lines: string[] = [];

  lines.push(`${indent}<div style={{ width: ${width}, height: ${height}, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.body, color: WF.ink }}>`);

  // Modal box
  lines.push(`${indent}  <SBox w={400} h={280} r={8} fill={WF.paper}>`);
  lines.push(`${indent}    <div style={{ position: 'absolute', inset: 0, padding: 24 }}>`);

  // Header
  lines.push(`${indent}      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>`);

  if (aiFeatures.length > 0) {
    lines.push(`${indent}        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>`);

    lines.push(`${indent}          <Sparkle size={18} color={WF.ai} />`);
    lines.push(`${indent}          <H size={20} weight={600}>${toTitleCase(name)}</H>`);
    lines.push(`${indent}        </div>`);
  } else {
    lines.push(`${indent}        <H size={20} weight={600}>${toTitleCase(name)}</H>`);
  }
  lines.push(`${indent}        <span style={{ fontSize: 24, cursor: 'pointer', color: WF.ink3 }}>×</span>`);
  lines.push(`${indent}      </div>`);

  // Description
  lines.push(`${indent}      <H size={14} color={WF.ink2} style={{ lineHeight: 1.6, marginBottom: 24 }}>`);

  if (aiFeatures.length > 0) {
    lines.push(`${indent}        Nova has analyzed your data and prepared the following suggestion. Review and apply as needed.`);
  } else {
    lines.push(`${indent}        This is a description of the action you're about to take. Please confirm to continue or cancel to go back.`);
  }
  lines.push(`${indent}      </H>`);

  // Form elements if needed
  if (elements.some(e => e.type === 'input')) {
    lines.push(`${indent}      <div style={{ marginBottom: 16 }}>`);

    lines.push(`${indent}        <H size={12} color={WF.ink3} style={{ marginBottom: 6 }}>Name</H>`);
    lines.push(`${indent}        <SBox w="100%" h={32} r={4}>`);
    lines.push(`${indent}          <div style={{ position: 'absolute', inset: 0, padding: '0 12px', display: 'flex', alignItems: 'center' }}>`);

    lines.push(`${indent}            <span style={{ color: WF.ink3 }}>Enter value...</span>`);
    lines.push(`${indent}          </div>`);
    lines.push(`${indent}        </SBox>`);
    lines.push(`${indent}      </div>`);
  }

  // Actions
  lines.push(`${indent}      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>`);

  lines.push(`${indent}        <SBtn w={80} h={32}>Cancel</SBtn>`);
  if (aiFeatures.length > 0) {
    lines.push(`${indent}        <SBtn w={100} h={32} fill={WF.ai} color={WF.paper} stroke={WF.ai}><Sparkle size={12}/> Apply</SBtn>`);
  } else {
    lines.push(`${indent}        <SBtn w={80} h={32} fill={WF.ink} color={WF.paper}>Confirm</SBtn>`);
  }
  lines.push(`${indent}      </div>`);

  lines.push(`${indent}    </div>`);
  lines.push(`${indent}  </SBox>`);
  lines.push(`${indent}</div>`);

  return lines.join('\n');
}

// Generate form layout
function generateFormLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  const { name, elements = [], aiFeatures = [], width, height } = spec;
  const indent = options.indent;

  let lines: string[] = [];

  lines.push(`${indent}<div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>`);

  // Top bar
  lines.push(`${indent}  <TopBar w={${width}} title="${toTitleCase(name)}" env="prod" />`);

  // Form container
  lines.push(`${indent}  <div style={{ flex: 1, padding: 36, display: 'flex', justifyContent: 'center' }}>`);
  lines.push(`${indent}    <SBox w={500} h="auto" minH={400} r={6} fill={WF.paper}>`);
  lines.push(`${indent}      <div style={{ position: 'absolute', inset: 0, padding: 24 }}>`);

  // Title
  lines.push(`${indent}        <H size={24} weight={600} style={{ marginBottom: 24 }}>${toTitleCase(name)}</H>`);

  // Form fields
  const fields = ['Name', 'Email', 'Description'];
  fields.forEach((field, i) => {
    lines.push(`${indent}        <div style={{ marginBottom: 20 }}>`);

    lines.push(`${indent}          <H size={12} color={WF.ink3} font={WF.head} style={{ marginBottom: 6 }}>${field}</H>`);
    lines.push(`${indent}          <SBox w="100%" h={36} r={4}>`);

    if (aiFeatures.includes('suggestions') && i === 1) {
      lines.push(`${indent}            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8 }}>`);

      lines.push(`${indent}              <span style={{ color: WF.ink3 }}>sam@acme.com</span>`);
      lines.push(`${indent}              <div style={{ flex: 1 }} />`);
      lines.push(`${indent}              <AIChip w={80}><Sparkle size={9}/> Fix</AIChip>`);
      lines.push(`${indent}            </div>`);
    } else {
      lines.push(`${indent}            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px' }}>`);

      lines.push(`${indent}              <span style={{ color: WF.ink3 }}>Enter ${field.toLowerCase()}...</span>`);
      lines.push(`${indent}            </div>`);
    }
    lines.push(`${indent}          </SBox>`);
    lines.push(`${indent}        </div>`);
  });

  // AI suggestion box
  if (aiFeatures.length > 0) {
    lines.push(`${indent}        <div style={{ padding: '10px 12px', background: WF.aiSoft, borderLeft: \`2px solid \${WF.ai}\`, marginBottom: 24 }}>`);

    lines.push(`${indent}          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>`);

    lines.push(`${indent}            <Sparkle size={12}/>`);
    lines.push(`${indent}            <div>`);
    lines.push(`${indent}              <H size={11} color={WF.ai} weight={600}>Nova suggestion</H>`);
    lines.push(`${indent}              <H size={12} color={WF.ink2} style={{ marginTop: 2 }}>Consider adding validation for the email field to ensure proper format.</H>`);
    lines.push(`${indent}            </div>`);
    lines.push(`${indent}          </div>`);
    lines.push(`${indent}        </div>`);
  }

  // Actions
  lines.push(`${indent}        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>`);

  lines.push(`${indent}          <SBtn w={80} h={32}>Cancel</SBtn>`);
  if (aiFeatures.length > 0) {
    lines.push(`${indent}          <SBtn w={100} h={32} fill={WF.ai} color={WF.paper} stroke={WF.ai}><Sparkle size={12}/> Save</SBtn>`);
  } else {
    lines.push(`${indent}          <SBtn w={80} h={32} fill={WF.ink} color={WF.paper}>Save</SBtn>`);
  }
  lines.push(`${indent}        </div>`);

  lines.push(`${indent}      </div>`);
  lines.push(`${indent}    </SBox>`);
  lines.push(`${indent}  </div>`);
  lines.push(`${indent}</div>`);

  return lines.join('\n');
}

// Generate custom layout
function generateCustomLayout(spec: DesignSpec, variantIndex: number, options: any): string {
  // Fallback to sidebar layout
  return generateSidebarLayout(spec, variantIndex, options);
}

// Generate table element
function generateTableElement(indent: string, aiFeatures: string[]): string {
  const lines: string[] = [];

  lines.push(`${indent}    <SBox w="100%" h={300} r={3}>`);
  lines.push(`${indent}      <div style={{ position: 'absolute', inset: 0, padding: 14 }}>`);

  // Header
  lines.push(`${indent}        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px', gap: 10, paddingBottom: 8, borderBottom: \`1px dashed \${WF.paperLine}\` }}>`);

  lines.push(`${indent}          <H size={11} color={WF.ink3} font={WF.head}>Name</H>`);
  lines.push(`${indent}          <H size={11} color={WF.ink3} font={WF.head}>Status</H>`);
  lines.push(`${indent}          <H size={11} color={WF.ink3} font={WF.head}>Updated</H>`);
  lines.push(`${indent}          <H size={11} color={WF.ink3} font={WF.head}></H>`);
  lines.push(`${indent}        </div>`);

  // Rows
  const rows = [
    { name: 'Item One', status: 'OK', color: WF.ok, time: '2h ago' },
    { name: 'Item Two', status: 'RUNNING', color: WF.ai, time: '5m ago' },
    { name: 'Item Three', status: 'FAILED', color: WF.bad, time: '1d ago' },
    { name: 'Item Four', status: 'OK', color: WF.ok, time: '3d ago' },
  ];

  rows.forEach((row, i) => {
    lines.push(`${indent}        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px', gap: 10, padding: '8px 0', borderBottom: \`1px dashed \${WF.paperLine}\` }}>`);

    lines.push(`${indent}          <H size={12}>${row.name}</H>`);

    if (row.status === 'RUNNING' && aiFeatures.length > 0) {
      lines.push(`${indent}          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>`);

      lines.push(`${indent}            <Sparkle size={10} color={WF.ai} />`);
      lines.push(`${indent}            <H size={12} color={WF.ai}>${row.status}</H>`);
      lines.push(`${indent}          </div>`);
    } else {
      lines.push(`${indent}          <H size={12} color={row.color}>${row.status}</H>`);
    }
    lines.push(`${indent}          <H size={12} color={WF.ink3}>${row.time}</H>`);
    lines.push(`${indent}          <div style={{ display: 'flex', gap: 4 }}>`);

    lines.push(`${indent}            <SBtn w={50} h={20} size={11}>View</SBtn>`);
    lines.push(`${indent}          </div>`);
    lines.push(`${indent}        </div>`);
  });

  lines.push(`${indent}      </div>`);
  lines.push(`${indent}    </SBox>`);

  return lines.join('\n');
}

// Generate form element
function generateFormElement(indent: string, aiFeatures: string[]): string {
  const lines: string[] = [];

  lines.push(`${indent}    <SBox w="100%" h={300} r={4}>`);
  lines.push(`${indent}      <div style={{ position: 'absolute', inset: 0, padding: 24 }}>`);

  // Title
  lines.push(`${indent}        <H size={18} weight={600} style={{ marginBottom: 20 }}>Quick Actions</H>`);

  // Form fields
  const fields = ['Label 1', 'Label 2', 'Label 3'];
  fields.forEach((field, i) => {
    lines.push(`${indent}        <div style={{ marginBottom: 16 }}>`);

    lines.push(`${indent}          <H size={12} color={WF.ink3} font={WF.head} style={{ marginBottom: 6 }}>${field}</H>`);
    lines.push(`${indent}          <SBox w="100%" h={32} r={4}>`);

    if (aiFeatures.includes('suggestions') && i === 1) {
      lines.push(`${indent}            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8 }}>`);

      lines.push(`${indent}              <span style={{ color: WF.ink3 }}>Suggested value</span>`);
      lines.push(`${indent}              <div style={{ flex: 1 }} />`);
      lines.push(`${indent}              <AIChip w={60}><Sparkle size={9}/> Use</AIChip>`);
      lines.push(`${indent}            </div>`);
    } else {
      lines.push(`${indent}            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px' }}>`);

      lines.push(`${indent}              <span style={{ color: WF.ink3 }}>Enter value...</span>`);
      lines.push(`${indent}            </div>`);
    }
    lines.push(`${indent}          </SBox>`);
    lines.push(`${indent}        </div>`);
  });

  // Submit button
  lines.push(`${indent}        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>`);

  if (aiFeatures.length > 0) {
    lines.push(`${indent}          <SBtn w={120} h={32} fill={WF.ai} color={WF.paper} stroke={WF.ai}><Sparkle size={12}/> AI Fill</SBtn>`);
  }
  lines.push(`${indent}          <SBtn w={80} h={32} fill={WF.ink} color={WF.paper}>Submit</SBtn>`);
  lines.push(`${indent}        </div>`);

  lines.push(`${indent}      </div>`);
  lines.push(`${indent}    </SBox>`);

  return lines.join('\n');
}

// Utility functions
function toPascalCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function toSnakeCase(str: string): string {
  return str
    .split(/[-\s]+/)
    .map(word => word.toLowerCase())
    .join('_');
}

function toTitleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
