// Request Parser - Parses user requests into DesignSpec
// Detects when context is missing and triggers interview

export type LayoutType = 'sidebar' | 'topnav' | 'dashboard' | 'modal' | 'form' | 'custom';

export interface UIElement {
  type: string;
  label?: string;
  props?: Record<string, any>;
  children?: UIElement[];
}

export interface DesignSpec {
  name: string;                    // Screen/component name
  description: string;             // User's original description
  layout?: LayoutType;             // Layout type
  variants?: number;               // Number of variants (1-4)
  elements?: UIElement[];          // UI elements to include
  aiFeatures?: string[];           // AI feature descriptions
  width?: number;                  // Artboard width
  height?: number;                 // Artboard height
  reference?: string;              // Reference screen name
  accessibility?: 'standard' | 'high'; // Accessibility priority
  sections?: Section[];            // For multi-section layouts
}

export interface Section {
  title: string;
  items: string[];
}

export interface InterviewQuestion {
  id: string;
  question: string;
  type: 'select' | 'text' | 'multi' | 'number';
  options?: string[];
  default?: any;
  required: boolean;
}

export interface InterviewState {
  spec: Partial<DesignSpec>;
  questions: InterviewQuestion[];
  currentIndex: number;
  answers: Record<string, any>;
}

// Keywords that indicate specific layouts
const LAYOUT_KEYWORDS: Record<LayoutType, string[]> = {
  sidebar: ['sidebar', 'left nav', 'side navigation', 'panel left', 'left panel'],
  topnav: ['top nav', 'topbar', 'header nav', 'top navigation'],
  dashboard: ['dashboard', 'overview', 'metrics', 'stats', 'cards', 'charts'],
  modal: ['modal', 'dialog', 'popup', 'overlay', 'sheet'],
  form: ['form', 'input', 'submit', 'field', 'login', 'signup', 'settings'],
  custom: ['custom', 'specific', 'unique'],
};

// Keywords that indicate specific elements
const ELEMENT_KEYWORDS: Record<string, string[]> = {
  nav: ['nav', 'navigation', 'menu', 'sidebar', 'tabs'],
  card: ['card', 'panel', 'box', 'container'],
  table: ['table', 'grid', 'list', 'rows'],
  chart: ['chart', 'graph', 'plot', 'visualization', 'sparkline', 'bar', 'line'],
  form: ['form', 'input', 'field', 'submit', 'button', 'select', 'checkbox', 'radio'],
  status: ['status', 'indicator', 'badge', 'tag', 'label'],
  search: ['search', 'filter', 'query', 'find'],
  ai: ['ai', 'nova', 'suggestion', 'recommend', 'optimize', 'generate', 'copilot'],
};

// Keywords that indicate AI features
const AI_KEYWORDS = [
  'ai', 'nova', 'suggestion', 'recommend', 'optimize', 'generate',
  'copilot', 'assistant', 'auto', 'smart', 'intelligent', 'predict',
  'analyze', 'diagnose', 'fix', 'explain', 'summarize',
];

// Keywords that indicate variant count
const VARIANT_KEYWORDS: Record<string, number> = {
  '1 variant': 1, 'one variant': 1, 'single': 1, 'one design': 1,
  '2 variant': 2, 'two variant': 2, 'pair': 2, 'dual': 2, 'ab test': 2,
  '3 variant': 3, 'three variant': 3, 'trio': 3,
  '4 variant': 4, 'four variant': 4, 'full': 4, 'all': 4,
};

// Parse a natural language request into a DesignSpec
export function parseRequest(request: string): DesignSpec {
  const lower = request.toLowerCase();

  // Extract name from request
  const name = extractName(request) || 'untitled';
  const description = request.trim();

  // Detect layout type
  const layout = detectLayout(lower);

  // Detect variant count
  const variants = detectVariants(lower);

  // Detect AI features
  const aiFeatures = detectAIFeatures(lower);

  // Detect elements
  const elements = detectElements(lower);

  // Detect reference screen
  const reference = detectReference(lower);

  return {
    name,
    description,
    layout,
    variants,
    elements,
    aiFeatures,
    width: 1280,
    height: 800,
    reference,
    accessibility: 'standard',
  };
}

// Extract a name from the request
function extractName(request: string): string | null {
  // Look for patterns like "Create a [name] page" or "Design [name]"
  const patterns = [
    /(?:create|design|build|generate|make)\s+(?:a\s+)?(?:\w+\s+)?(.+?)(?:\s+(?:page|screen|view|dialog|modal|form|dashboard|interface))/i,
    /^(.+?)\s+(?:page|screen|view|dialog|modal|form|dashboard|interface)$/i,
  ];

  for (const pattern of patterns) {
    const match = request.match(pattern);
    if (match && match[1]) {
      // Convert to kebab-case
      return match[1].trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    }
  }

  // Try to extract the first meaningful phrase
  const words = request.split(/\s+/).filter(w => w.length > 2 && !/^(?:create|design|build|generate|make|with|and|for|the|a|an)$/i.test(w));
  if (words.length > 0) {
    return words.slice(0, 3).join('-').toLowerCase().replace(/[^a-z0-9-]/g, '');
  }

  return null;
}

// Detect layout type from keywords
function detectLayout(text: string): LayoutType | undefined {
  for (const [layout, keywords] of Object.entries(LAYOUT_KEYWORDS)) {
    if (keywords.some(kw => text.includes(kw))) {
      return layout as LayoutType;
    }
  }
  return undefined;
}

// Detect number of variants from keywords
function detectVariants(text: string): number | undefined {
  for (const [keyword, count] of Object.entries(VARIANT_KEYWORDS)) {
    if (text.includes(keyword)) {
      return count;
    }
  }
  return undefined;
}

// Detect AI features mentioned
function detectAIFeatures(text: string): string[] {
  const features: string[] = [];

  if (text.includes('suggestion') || text.includes('recommend')) {
    features.push('suggestions');
  }
  if (text.includes('optimize') || text.includes('performance')) {
    features.push('optimization');
  }
  if (text.includes('generate') || text.includes('create')) {
    features.push('generation');
  }
  if (text.includes('diagnose') || text.includes('debug') || text.includes('fix')) {
    features.push('diagnostics');
  }
  if (text.includes('analyze') || text.includes('explain')) {
    features.push('analysis');
  }

  return features;
}

// Detect UI elements from keywords
function detectElements(text: string): UIElement[] {
  const elements: UIElement[] = [];

  // Navigation
  if (ELEMENT_KEYWORDS.nav.some(kw => text.includes(kw))) {
    elements.push({ type: 'nav' });
  }

  // Cards
  if (ELEMENT_KEYWORDS.card.some(kw => text.includes(kw))) {
    elements.push({ type: 'card' });
  }

  // Tables
  if (ELEMENT_KEYWORDS.table.some(kw => text.includes(kw))) {
    elements.push({ type: 'table' });
  }

  // Charts
  if (ELEMENT_KEYWORDS.chart.some(kw => text.includes(kw))) {
    elements.push({ type: 'chart' });
  }

  // Forms
  if (ELEMENT_KEYWORDS.form.some(kw => text.includes(kw))) {
    elements.push({ type: 'form' });
  }

  // Search
  if (ELEMENT_KEYWORDS.search.some(kw => text.includes(kw))) {
    elements.push({ type: 'search' });
  }

  // Status indicators
  if (ELEMENT_KEYWORDS.status.some(kw => text.includes(kw))) {
    elements.push({ type: 'status' });
  }

  // Buttons
  if (text.includes('button') || text.includes('btn') || text.includes('submit') || text.includes('cancel')) {
    elements.push({ type: 'button' });
  }

  // Input fields
  if (text.includes('input') || text.includes('field') || text.includes('text') || text.includes('email') || text.includes('password')) {
    elements.push({ type: 'input' });
  }

  return elements;
}

// Detect reference to existing screen
function detectReference(text: string): string | undefined {
  const references = ['home', 'notebook', 'sql', 'pipeline', 'others'];
  for (const ref of references) {
    if (text.includes(`like ${ref}`) || text.includes(`similar to ${ref}`) || text.includes(`reference ${ref}`)) {
      return `screens-${ref}.jsx`;
    }
  }
  return undefined;
}

// Check if an interview is needed
export function needsInterview(spec: DesignSpec): boolean {
  return !spec.layout || !spec.elements || spec.elements.length === 0 || spec.variants === undefined;
}

// Generate interview questions based on missing information
export function generateInterviewQuestions(spec: Partial<DesignSpec>): InterviewQuestion[] {
  const questions: InterviewQuestion[] = [];

  // Layout type question
  if (!spec.layout) {
    questions.push({
      id: 'layout',
      question: 'What layout type do you prefer?',
      type: 'select',
      options: ['Sidebar navigation', 'Top navigation', 'Dashboard (cards + charts)', 'Modal/Dialog', 'Form', 'Custom'],
      required: true,
    });
  }

  // Variants question
  if (spec.variants === undefined) {
    questions.push({
      id: 'variants',
      question: 'How many design variants do you want?',
      type: 'select',
      options: ['1 (single design)', '2 (A/B test)', '3 (multiple options)', '4 (full exploration)'],
      default: '1 (single design)',
      required: false,
    });
  }

  // Elements question
  if (!spec.elements || spec.elements.length === 0) {
    questions.push({
      id: 'elements',
      question: 'What key elements should be included?',
      type: 'multi',
      options: ['Navigation items', 'Forms/inputs', 'Data tables', 'Charts/graphs', 'Status indicators', 'Search/filter', 'AI suggestions panel', 'Cards/panels'],
      required: true,
    });
  }

  // AI features question
  questions.push({
    id: 'aiFeatures',
    question: 'Should AI features be included?',
    type: 'select',
    options: ['No AI features', 'AI suggestions panel', 'AI-optimized components', 'AI throughout'],
    default: 'No AI features',
    required: false,
  });

  // Reference screen question
  if (!spec.reference) {
    questions.push({
      id: 'reference',
      question: 'Any existing screen to reference?',
      type: 'select',
      options: ['Home (dashboard)', 'Notebook (editor)', 'SQL (query)', 'Pipeline (orchestration)', 'Others (components)', 'None'],
      default: 'None',
      required: false,
    });
  }

  return questions;
}

// Parse interview answer
export function parseAnswer(questionId: string, answer: string, spec: Partial<DesignSpec>): Partial<DesignSpec> {
  const updated = { ...spec };

  switch (questionId) {
    case 'layout':
      const layoutMap: Record<string, LayoutType> = {
        'Sidebar navigation': 'sidebar',
        'Top navigation': 'topnav',
        'Dashboard (cards + charts)': 'dashboard',
        'Modal/Dialog': 'modal',
        'Form': 'form',
        'Custom': 'custom',
      };
      updated.layout = layoutMap[answer] || 'custom';
      break;

    case 'variants':
      const variantMap: Record<string, number> = {
        '1 (single design)': 1,
        '2 (A/B test)': 2,
        '3 (multiple options)': 3,
        '4 (full exploration)': 4,
      };
      updated.variants = variantMap[answer] || 1;
      break;

    case 'elements':
      const elementMap: Record<string, string> = {
        'Navigation items': 'nav',
        'Forms/inputs': 'form',
        'Data tables': 'table',
        'Charts/graphs': 'chart',
        'Status indicators': 'status',
        'Search/filter': 'search',
        'AI suggestions panel': 'ai-panel',
        'Cards/panels': 'card',
      };
      if (Array.isArray(answer)) {
        updated.elements = answer.map(a => ({ type: elementMap[a] || a }));
      } else {
        updated.elements = [{ type: elementMap[answer] || answer }];
      }
      break;

    case 'aiFeatures':
      const aiMap: Record<string, string[]> = {
        'No AI features': [],
        'AI suggestions panel': ['suggestions'],
        'AI-optimized components': ['optimization'],
        'AI throughout': ['suggestions', 'optimization', 'diagnostics'],
      };
      updated.aiFeatures = aiMap[answer] || [];
      break;

    case 'reference':
      const refMap: Record<string, string> = {
        'Home (dashboard)': 'screens-home.jsx',
        'Notebook (editor)': 'screens-notebook.jsx',
        'SQL (query)': 'screens-sql.jsx',
        'Pipeline (orchestration)': 'screens-pipeline.jsx',
        'Others (components)': 'screens-others.jsx',
        'None': undefined,
      };
      updated.reference = refMap[answer];
      break;
  }

  return updated;
}

// Format interview questions for display
export function formatInterviewQuestions(questions: InterviewQuestion[]): string {
  return questions.map((q, i) => {
    let output = `${i + 1}. ${q.question}\n`;
    if (q.options) {
      output += q.options.map(opt => `   [ ] ${opt}`).join('\n') + '\n';
    }
    return output;
  }).join('\n');
}

// Validate a DesignSpec
export function validateSpec(spec: DesignSpec): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!spec.name || spec.name.trim() === '') {
    errors.push('Name is required');
  }

  if (!spec.layout) {
    errors.push('Layout type is required');
  }

  if (!spec.elements || spec.elements.length === 0) {
    errors.push('At least one element is required');
  }

  if (spec.variants !== undefined && (spec.variants < 1 || spec.variants > 4)) {
    errors.push('Variants must be between 1 and 4');
  }

  if (spec.width !== undefined && spec.width <= 0) {
    errors.push('Width must be positive');
  }

  if (spec.height !== undefined && spec.height <= 0) {
    errors.push('Height must be positive');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
