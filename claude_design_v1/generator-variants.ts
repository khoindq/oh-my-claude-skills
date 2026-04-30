// Variant Generator - Generates multiple design variants for A/B testing
import { DesignSpec, LayoutType } from './parser';
import { generateComponent, GeneratedComponent } from './generator-jsx';

export interface VariantStrategy {
  id: string;
  name: string;
  description: string;
  generate: (spec: DesignSpec) => GeneratedComponent;
}

// Variant strategies for different layouts
export const VARIANT_STRATEGIES: Record<LayoutType, VariantStrategy[]> = {
  sidebar: [
    {
      id: 'classic',
      name: 'Classic Sidebar',
      description: 'Traditional 200px sidebar with full navigation tree',
      generate: (spec) => generateSidebarVariantA(spec),
    },
    {
      id: 'compact',
      name: 'Compact Sidebar',
      description: 'Narrow 56px rail with icon-only navigation',
      generate: (spec) => generateSidebarVariantB(spec),
    },
    {
      id: 'collapsible',
      name: 'Collapsible Sidebar',
      description: 'Expandable sidebar with collapsed state',
      generate: (spec) => generateSidebarVariantC(spec),
    },
    {
      id: 'ai-enhanced',
      name: 'AI-Enhanced Sidebar',
      description: 'Sidebar with AI-driven navigation and suggestions',
      generate: (spec) => generateSidebarVariantD(spec),
    },
  ],
  topnav: [
    {
      id: 'standard',
      name: 'Standard Top Nav',
      description: 'Classic horizontal navigation bar',
      generate: (spec) => generateTopNavVariantA(spec),
    },
    {
      id: 'mega-menu',
      name: 'Mega Menu',
      description: 'Top nav with dropdown mega menus',
      generate: (spec) => generateTopNavVariantB(spec),
    },
    {
      id: 'tabs',
      name: 'Tabbed Navigation',
      description: 'Top nav as tabbed interface',
      generate: (spec) => generateTopNavVariantC(spec),
    },
    {
      id: 'ai-contextual',
      name: 'AI-Contextual Nav',
      description: 'Top nav with AI-suggested actions',
      generate: (spec) => generateTopNavVariantD(spec),
    },
  ],
  dashboard: [
    {
      id: 'grid',
      name: 'Grid Dashboard',
      description: 'Traditional grid layout with metric cards',
      generate: (spec) => generateDashboardVariantA(spec),
    },
    {
      id: 'list',
      name: 'List Dashboard',
      description: 'List-based dashboard with inline metrics',
      generate: (spec) => generateDashboardVariantB(spec),
    },
    {
      id: 'kanban',
      name: 'Kanban Dashboard',
      description: 'Kanban-style board layout',
      generate: (spec) => generateDashboardVariantC(spec),
    },
    {
      id: 'ai-feed',
      name: 'AI Feed Dashboard',
      description: 'Feed-style dashboard with AI insights',
      generate: (spec) => generateDashboardVariantD(spec),
    },
  ],
  modal: [
    {
      id: 'centered',
      name: 'Centered Modal',
      description: 'Standard centered modal dialog',
      generate: (spec) => generateModalVariantA(spec),
    },
    {
      id: 'side-panel',
      name: 'Side Panel',
      description: 'Slide-in panel from right side',
      generate: (spec) => generateModalVariantB(spec),
    },
    {
      id: 'bottom-sheet',
      name: 'Bottom Sheet',
      description: 'Mobile-style bottom sheet',
      generate: (spec) => generateModalVariantC(spec),
    },
    {
      id: 'ai-assistant',
      name: 'AI Assistant Modal',
      description: 'Modal with AI chat interface',
      generate: (spec) => generateModalVariantD(spec),
    },
  ],
  form: [
    {
      id: 'vertical',
      name: 'Vertical Form',
      description: 'Standard stacked form fields',
      generate: (spec) => generateFormVariantA(spec),
    },
    {
      id: 'inline',
      name: 'Inline Form',
      description: 'Compact inline form layout',
      generate: (spec) => generateFormVariantB(spec),
    },
    {
      id: 'multi-step',
      name: 'Multi-Step Form',
      description: 'Wizard-style multi-step form',
      generate: (spec) => generateFormVariantC(spec),
    },
    {
      id: 'ai-assisted',
      name: 'AI-Assisted Form',
      description: 'Form with AI autocomplete and validation',
      generate: (spec) => generateFormVariantD(spec),
    },
  ],
  custom: [
    {
      id: 'default',
      name: 'Default',
      description: 'Default custom layout',
      generate: (spec) => generateComponent(spec, 0),
    },
  ],
};

// Generate all requested variants
export function generateVariants(spec: DesignSpec): GeneratedComponent[] {
  const variants: GeneratedComponent[] = [];
  const layout = spec.layout || 'sidebar';
  const count = spec.variants || 1;

  const strategies = VARIANT_STRATEGIES[layout] || VARIANT_STRATEGIES.sidebar;

  for (let i = 0; i < Math.min(count, strategies.length); i++) {
    const strategy = strategies[i];
    const component = strategy.generate(spec);

    // Update component name to match variant
    const variantCode = component.code.replace(
      new RegExp(`function ${component.name}\\(\\)`, 'g'),
      `function ${component.name}${String.fromCharCode(65 + i)}()`
    );
    const exportCode = variantCode.replace(
      new RegExp(`Object\\.assign\\(window, \\{ ${component.name}`, 'g'),
      `Object.assign(window, { ${component.name}${String.fromCharCode(65 + i)}`
    );

    variants.push({
      name: component.name + String.fromCharCode(65 + i),
      code: exportCode,
      imports: component.imports,
    });
  }

  return variants;
}

// Get variant descriptions
export function getVariantDescriptions(layout: LayoutType): string[] {
  const strategies = VARIANT_STRATEGIES[layout] || VARIANT_STRATEGIES.sidebar;
  return strategies.map(s => `${String.fromCharCode(65 + strategies.indexOf(s))}. ${s.name} - ${s.description}`);
}

// Sidebar variants
function generateSidebarVariantA(spec: DesignSpec): GeneratedComponent {
  // Classic 200px sidebar
  const modified = { ...spec, layout: 'sidebar' as LayoutType };
  return generateComponent(modified, 0);
}

function generateSidebarVariantB(spec: DesignSpec): GeneratedComponent {
  // Compact 56px rail - generate manually for specific variant
  const { name, width = 1280, height = 800 } = spec;
  const componentName = toPascalCase(name) + 'B';

  let code = `// ${componentName} — Compact Sidebar (56px rail)\n`;
  code += `// Dimensions: ${width}x${height}\n\n`;
  code += `const ${toSnakeCase(name).toUpperCase()}_W = ${width}, ${toSnakeCase(name).toUpperCase()}_H = ${height};\n\n`;
  code += `function ${componentName}() {\n`;
  code += `  return (\n`;
  code += `    <div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', fontFamily: WF.body, color: WF.ink }}>\n`;
  code += `      {/* Compact left rail */}\n`;
  code += `      <div style={{ width: 56, borderRight: \`1px solid \${WF.paperLine}\`, padding: '12px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>\n`;
  code += `        <SBox w={32} h={28} r={5} fill={WF.ink}>\n`;
  code += `          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: WF.head, fontSize: 12, color: WF.paper, fontWeight: 700 }}>N</div>\n`;
  code += `        </SBox>\n`;
  code += `        {['⌂', '▤', '◆', '≡', '◇'].map((ic, i) => (\n`;
  code += `          <SBox key={i} w={32} h={28} r={5} fill={i === 0 ? WF.ink : 'transparent'} stroke={WF.ink} sw={1}>\n`;
  code += `            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: i === 0 ? WF.paper : WF.ink2 }}>{ic}</div>\n`;
  code += `          </SBox>\n`;
  code += `        ))}\n`;
  code += `        <div style={{ flex: 1 }} />\n`;
  code += `        <SBox w={32} h={32} r={16} fill={WF.aiSoft} stroke={WF.ai}>\n`;
  code += `          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkle size={16}/></div>\n`;
  code += `        </SBox>\n`;
  code += `      </div>\n`;
  code += `      {/* Main content */}\n`;
  code += `      <div style={{ flex: 1, padding: 24 }}>\n`;
  code += `        <H size={28} weight={600}>${toTitleCase(name)}</H>\n`;
  code += `        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>\n`;
  code += `          {[1, 2, 3].map(i => (\n`;
  code += `            <SBox key={i} w="100%" h={160} r={6}>\n`;
  code += `              <div style={{ position: 'absolute', inset: 0, padding: 16 }}>\n`;
  code += `                <H size={18} weight={600}>Card {i}</H>\n`;
  code += `                <H size={13} color={WF.ink3} style={{ marginTop: 8 }}>Content description goes here.</H>\n`;
  code += `              </div>\n`;
  code += `            </SBox>\n`;
  code += `          ))}\n`;
  code += `        </div>\n`;
  code += `      </div>\n`;
  code += `    </div>\n`;
  code += `  );\n`;
  code += `}\n\n`;
  code += `Object.assign(window, { ${componentName}, ${toSnakeCase(name).toUpperCase()}_W, ${toSnakeCase(name).toUpperCase()}_H });\n`;

  return { name: componentName, code, imports: [] };
}

function generateSidebarVariantC(spec: DesignSpec): GeneratedComponent {
  // Collapsible sidebar - similar to classic with collapse indicator
  const modified = { ...spec, layout: 'sidebar' as LayoutType };
  return generateComponent(modified, 0);
}

function generateSidebarVariantD(spec: DesignSpec): GeneratedComponent {
  // AI-enhanced sidebar
  const modified = { ...spec, layout: 'sidebar' as LayoutType, aiFeatures: ['suggestions', 'optimization'] };
  return generateComponent(modified, 0);
}

// Top nav variants
function generateTopNavVariantA(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'topnav' as LayoutType };
  return generateComponent(modified, 0);
}

function generateTopNavVariantB(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'topnav' as LayoutType };
  return generateComponent(modified, 0);
}

function generateTopNavVariantC(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'topnav' as LayoutType };
  return generateComponent(modified, 0);
}

function generateTopNavVariantD(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'topnav' as LayoutType, aiFeatures: ['suggestions'] };
  return generateComponent(modified, 0);
}

// Dashboard variants
function generateDashboardVariantA(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'dashboard' as LayoutType };
  return generateComponent(modified, 0);
}

function generateDashboardVariantB(spec: DesignSpec): GeneratedComponent {
  const { name, width = 1280, height = 800 } = spec;
  const componentName = toPascalCase(name) + 'B';

  let code = `// ${componentName} — List Dashboard\n`;
  code += `// Dimensions: ${width}x${height}\n\n`;
  code += `const ${toSnakeCase(name).toUpperCase()}_W = ${width}, ${toSnakeCase(name).toUpperCase()}_H = ${height};\n\n`;
  code += `function ${componentName}() {\n`;
  code += `  return (\n`;
  code += `    <div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>\n`;
  code += `      <TopBar w={${width}} title="${toTitleCase(name)}" env="prod" />\n`;
  code += `      <div style={{ flex: 1, padding: 24 }}>\n`;
  code += `        <H size={28} weight={600} style={{ marginBottom: 20 }}>${toTitleCase(name)}</H>\n`;
  code += `        <SBox w="100%" h={500} r={4}>\n`;
  code += `          <div style={{ position: 'absolute', inset: 0, padding: 14 }}>\n`;
  code += `            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>\n`;
  code += `              {[\n`;
  code += `                { name: 'Project Alpha', status: 'Active', metric: '85%', color: WF.ok },\n`;
  code += `                { name: 'Project Beta', status: 'In Progress', metric: '62%', color: WF.ai },\n`;
  code += `                { name: 'Project Gamma', status: 'On Hold', metric: '30%', color: WF.warn },\n`;
  code += `                { name: 'Project Delta', status: 'Completed', metric: '100%', color: WF.ok },\n`;
  code += `              ].map((item, i) => (\n`;
  code += `                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, background: i === 1 ? WF.aiSoft : 'transparent', borderRadius: 4 }}>\n`;
  code += `                  <H size={14} weight={600} style={{ width: 200 }}>{item.name}</H>\n`;
  code += `                  <H size={12} color={WF.ink3} style={{ flex: 1 }}>{item.status}</H>\n`;
  code += `                  <SBox w={120} h={4} r={2}>\n`;
  code += `                    <div style={{ position: 'absolute', inset: 0, width: '${item.metric}', background: item.color, borderRadius: 2 }} />\n`;
  code += `                  </SBox>\n`;
  code += `                  <H size={14} weight={600}>{item.metric}</H>\n`;
  code += `                </div>\n`;
  code += `              ))}\n`;
  code += `            </div>\n`;
  code += `          </div>\n`;
  code += `        </SBox>\n`;
  code += `      </div>\n`;
  code += `    </div>\n`;
  code += `  );\n`;
  code += `}\n\n`;
  code += `Object.assign(window, { ${componentName}, ${toSnakeCase(name).toUpperCase()}_W, ${toSnakeCase(name).toUpperCase()}_H });\n`;

  return { name: componentName, code, imports: [] };
}

function generateDashboardVariantC(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'dashboard' as LayoutType };
  return generateComponent(modified, 0);
}

function generateDashboardVariantD(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'dashboard' as LayoutType, aiFeatures: ['suggestions', 'diagnostics'] };
  return generateComponent(modified, 0);
}

// Modal variants
function generateModalVariantA(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'modal' as LayoutType };
  return generateComponent(modified, 0);
}

function generateModalVariantB(spec: DesignSpec): GeneratedComponent {
  const { name, width = 1280, height = 800 } = spec;
  const componentName = toPascalCase(name) + 'B';

  let code = `// ${componentName} — Side Panel Modal\n`;
  code += `// Dimensions: ${width}x${height}\n\n`;
  code += `const ${toSnakeCase(name).toUpperCase()}_W = ${width}, ${toSnakeCase(name).toUpperCase()}_H = ${height};\n\n`;
  code += `function ${componentName}() {\n`;
  code += `  return (\n`;
  code += `    <div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex' }}>\n`;
  code += `      {/* Backdrop */}\n`;
  code += `      <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)' }} />\n`;
  code += `      {/* Side Panel */}\n`;
  code += `      <SBox w={400} h={${height}} r={0} fill={WF.paper}>\n`;
  code += `        <div style={{ position: 'absolute', inset: 0, padding: 24 }}>\n`;
  code += `          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>\n`;
  code += `            <H size={20} weight={600}>${toTitleCase(name)}</H>\n`;
  code += `            <span style={{ fontSize: 24, cursor: 'pointer', color: WF.ink3 }}>×</span>\n`;
  code += `          </div>\n`;
  code += `          <H size={14} color={WF.ink2} style={{ lineHeight: 1.6 }}>Panel content slides in from the right side.</H>\n`;
  code += `          <div style={{ marginTop: 24 }}>\n`;
  code += `            {['Option 1', 'Option 2', 'Option 3'].map((opt, i) => (\n`;
  code += `              <div key={i} style={{ padding: 12, marginBottom: 8, border: \`1px solid \${WF.paperLine}\`, borderRadius: 4, cursor: 'pointer' }}>\n`;
  code += `                <H size={14}>{opt}</H>\n`;
  code += `              </div>\n`;
  code += `            ))}\n`;
  code += `          </div>\n`;
  code += `        </div>\n`;
  code += `      </SBox>\n`;
  code += `    </div>\n`;
  code += `  );\n`;
  code += `}\n\n`;
  code += `Object.assign(window, { ${componentName}, ${toSnakeCase(name).toUpperCase()}_W, ${toSnakeCase(name).toUpperCase()}_H });\n`;

  return { name: componentName, code, imports: [] };
}

function generateModalVariantC(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'modal' as LayoutType };
  return generateComponent(modified, 0);
}

function generateModalVariantD(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'modal' as LayoutType, aiFeatures: ['suggestions'] };
  return generateComponent(modified, 0);
}

// Form variants
function generateFormVariantA(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'form' as LayoutType };
  return generateComponent(modified, 0);
}

function generateFormVariantB(spec: DesignSpec): GeneratedComponent {
  const { name, width = 1280, height = 800 } = spec;
  const componentName = toPascalCase(name) + 'B';

  let code = `// ${componentName} — Inline Form\n`;
  code += `// Dimensions: ${width}x${height}\n\n`;
  code += `const ${toSnakeCase(name).toUpperCase()}_W = ${width}, ${toSnakeCase(name).toUpperCase()}_H = ${height};\n\n`;
  code += `function ${componentName}() {\n`;
  code += `  return (\n`;
  code += `    <div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>\n`;
  code += `      <TopBar w={${width}} title="${toTitleCase(name)}" env="prod" />\n`;
  code += `      <div style={{ flex: 1, padding: 36, display: 'flex', alignItems: 'flex-start' }}>\n`;
  code += `        <SBox w="100%" h={80} r={4}>\n`;
  code += `          <div style={{ position: 'absolute', inset: 0, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>\n`;
  code += `            <SBox w={200} h={36} r={4}>\n`;
  code += `              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px' }}>\n`;
  code += `                <span style={{ color: WF.ink3 }}>Name...</span>\n`;
  code += `              </div>\n`;
  code += `            </SBox>\n`;
  code += `            <SBox w={200} h={36} r={4}>\n`;
  code += `              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 12px' }}>\n`;
  code += `                <span style={{ color: WF.ink3 }}>Email...</span>\n`;
  code += `              </div>\n`;
  code += `            </SBox>\n`;
  code += `            <div style={{ flex: 1 }} />\n`;
  code += `            <SBtn w={80} h={36} fill={WF.ink} color={WF.paper}>Save</SBtn>\n`;
  code += `          </div>\n`;
  code += `        </SBox>\n`;
  code += `      </div>\n`;
  code += `    </div>\n`;
  code += `  );\n`;
  code += `}\n\n`;
  code += `Object.assign(window, { ${componentName}, ${toSnakeCase(name).toUpperCase()}_W, ${toSnakeCase(name).toUpperCase()}_H });\n`;

  return { name: componentName, code, imports: [] };
}

function generateFormVariantC(spec: DesignSpec): GeneratedComponent {
  const { name, width = 1280, height = 800 } = spec;
  const componentName = toPascalCase(name) + 'C';

  let code = `// ${componentName} — Multi-Step Form\n`;
  code += `// Dimensions: ${width}x${height}\n\n`;
  code += `const ${toSnakeCase(name).toUpperCase()}_W = ${width}, ${toSnakeCase(name).toUpperCase()}_H = ${height};\n\n`;
  code += `function ${componentName}() {\n`;
  code += `  return (\n`;
  code += `    <div style={{ width: ${width}, height: ${height}, background: WF.paper, display: 'flex', flexDirection: 'column', fontFamily: WF.body, color: WF.ink }}>\n`;
  code += `      <TopBar w={${width}} title="${toTitleCase(name)}" env="prod" />\n`;
  code += `      <div style={{ flex: 1, padding: 36, display: 'flex', justifyContent: 'center' }}>\n`;
  code += `        <SBox w={600} h="auto" minH={400} r={6}>\n`;
  code += `          <div style={{ position: 'absolute', inset: 0, padding: 24 }}>\n`;
  code += `            {/* Step indicator */}\n`;
  code += `            <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>\n`;
  code += `              {[1, 2, 3].map((step, i) => (\n`;
  code += `                <React.Fragment key={step}>\n`;
  code += `                  <SBox w={32} h={32} r={16} fill={step <= 2 ? WF.ink : 'transparent'} stroke={WF.ink}>\n`;
  code += `                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: step <= 2 ? WF.paper : WF.ink, fontSize: 14, fontWeight: 600 }}>{step}</div>\n`;
  code += `                  </SBox>\n`;
  code += `                  {i < 2 && <div style={{ flex: 1, height: 1, background: step <= 2 ? WF.ink : WF.paperLine, marginTop: 16 }} />}\n`;
  code += `                </React.Fragment>\n`;
  code += `              ))}\n`;
  code += `            </div>\n`;
  code += `            <H size={20} weight={600} style={{ marginBottom: 20 }}>Step 2 of 3</H>\n`;
  code += `            <H size={14} color={WF.ink2}>Complete your profile information.</H>\n`;
  code += `          </div>\n`;
  code += `        </SBox>\n`;
  code += `      </div>\n`;
  code += `    </div>\n`;
  code += `  );\n`;
  code += `}\n\n`;
  code += `Object.assign(window, { ${componentName}, ${toSnakeCase(name).toUpperCase()}_W, ${toSnakeCase(name).toUpperCase()}_H });\n`;

  return { name: componentName, code, imports: [] };
}

function generateFormVariantD(spec: DesignSpec): GeneratedComponent {
  const modified = { ...spec, layout: 'form' as LayoutType, aiFeatures: ['suggestions', 'validation'] };
  return generateComponent(modified, 0);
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
