// Accessibility Layer - Generates ARIA attributes and semantic HTML
import { DesignSpec, UIElement } from './parser';

export interface A11yOptions {
  level?: 'standard' | 'high';
  includeLiveRegions?: boolean;
  includeKeyboardNav?: boolean;
  includeLabels?: boolean;
}

export interface A11yAttributes {
  role?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-live'?: 'polite' | 'assertive' | 'off';
  'aria-atomic'?: boolean;
  'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time';
  'aria-hidden'?: boolean;
  'aria-expanded'?: boolean;
  'aria-pressed'?: boolean;
  'aria-checked'?: boolean;
  'aria-selected'?: boolean;
  'aria-disabled'?: boolean;
  'aria-required'?: boolean;
  'aria-invalid'?: boolean;
  'aria-valuemin'?: number;
  'aria-valuemax'?: number;
  'aria-valuenow'?: number;
  'aria-valuetext'?: string;
  tabIndex?: number;
  onKeyDown?: string;
}

// Generate ARIA attributes for a UI element
export function generateA11yAttributes(element: UIElement, index: number, options: A11yOptions = {}): A11yAttributes {
  const { level = 'standard', includeKeyboardNav = true, includeLabels = true } = options;
  const attrs: A11yAttributes = {};

  switch (element.type) {
    case 'nav':
      attrs.role = 'navigation';
      if (includeLabels) attrs['aria-label'] = 'Main navigation';
      break;

    case 'button':
      attrs.role = 'button';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Button';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = 0;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'link':
      attrs.role = 'link';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Link';
      }
      break;

    case 'form':
      attrs.role = 'form';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Form';
      }
      break;

    case 'input':
    case 'text':
      attrs.role = element.type === 'text' ? 'textbox' : undefined;
      if (element.props?.required) {
        attrs['aria-required'] = true;
      }
      if (element.props?.disabled) {
        attrs['aria-disabled'] = true;
      }
      if (element.props?.invalid) {
        attrs['aria-invalid'] = true;
      }
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Input field';
      }
      break;

    case 'select':
      attrs.role = 'combobox';
      if (element.props?.required) {
        attrs['aria-required'] = true;
      }
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Select';
      }
      break;

    case 'checkbox':
      attrs.role = 'checkbox';
      attrs['aria-checked'] = element.props?.checked || false;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Checkbox';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = 0;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'radio':
      attrs.role = 'radio';
      attrs['aria-checked'] = element.props?.checked || false;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Radio button';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = 0;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'tab':
      attrs.role = 'tab';
      attrs['aria-selected'] = element.props?.active || false;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Tab';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = element.props?.active ? 0 : -1;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'tabpanel':
      attrs.role = 'tabpanel';
      attrs['aria-labelledby'] = element.props?.labelledby;
      break;

    case 'dialog':
    case 'modal':
      attrs.role = 'dialog';
      attrs['aria-modal'] = true;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Dialog';
      }
      break;

    case 'alert':
      attrs.role = 'alert';
      attrs['aria-live'] = 'assertive';
      attrs['aria-atomic'] = true;
      break;

    case 'status':
      attrs.role = 'status';
      attrs['aria-live'] = 'polite';
      attrs['aria-atomic'] = true;
      break;

    case 'progress':
      attrs.role = 'progressbar';
      attrs['aria-valuemin'] = 0;
      attrs['aria-valuemax'] = 100;
      attrs['aria-valuenow'] = element.props?.value || 0;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Progress';
      }
      break;

    case 'slider':
      attrs.role = 'slider';
      attrs['aria-valuemin'] = element.props?.min || 0;
      attrs['aria-valuemax'] = element.props?.max || 100;
      attrs['aria-valuenow'] = element.props?.value || 0;
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Slider';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = 0;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'menu':
      attrs.role = 'menu';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Menu';
      }
      break;

    case 'menuitem':
      attrs.role = 'menuitem';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Menu item';
      }
      if (includeKeyboardNav) {
        attrs.tabIndex = -1;
        attrs.onKeyDown = 'handleKeyDown';
      }
      break;

    case 'tooltip':
      attrs.role = 'tooltip';
      attrs['aria-hidden'] = true;
      break;

    case 'search':
      attrs.role = 'search';
      if (includeLabels) {
        attrs['aria-label'] = 'Search';
      }
      break;

    case 'main':
      attrs.role = 'main';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Main content';
      }
      break;

    case 'complementary':
    case 'sidebar':
      attrs.role = 'complementary';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Sidebar';
      }
      break;

    case 'banner':
    case 'header':
      attrs.role = 'banner';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Header';
      }
      break;

    case 'contentinfo':
    case 'footer':
      attrs.role = 'contentinfo';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Footer';
      }
      break;

    case 'navigation':
      attrs.role = 'navigation';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Navigation';
      }
      break;

    case 'region':
      attrs.role = 'region';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Region';
      }
      break;

    case 'list':
      attrs.role = 'list';
      break;

    case 'listitem':
      attrs.role = 'listitem';
      break;

    case 'table':
      attrs.role = 'table';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Table';
      }
      break;

    case 'grid':
      attrs.role = 'grid';
      break;

    case 'row':
      attrs.role = 'row';
      break;

    case 'columnheader':
      attrs.role = 'columnheader';
      attrs['aria-sort'] = 'none';
      break;

    case 'gridcell':
      attrs.role = 'gridcell';
      break;

    case 'img':
      attrs.role = 'img';
      if (includeLabels) {
        attrs['aria-label'] = element.label || 'Image';
      }
      break;

    case 'separator':
      attrs.role = 'separator';
      attrs['aria-orientation'] = 'horizontal';
      break;
  }

  return attrs;
}

// Generate ARIA attributes for AI features
export function generateAIA11yAttributes(aiFeature: string): A11yAttributes {
  const attrs: A11yAttributes = {};

  switch (aiFeature) {
    case 'suggestions':
      attrs.role = 'status';
      attrs['aria-live'] = 'polite';
      attrs['aria-atomic'] = true;
      attrs['aria-label'] = 'AI suggestions';
      break;

    case 'optimization':
      attrs.role = 'status';
      attrs['aria-live'] = 'polite';
      attrs['aria-label'] = 'Optimization suggestion';
      break;

    case 'diagnostics':
      attrs.role = 'alert';
      attrs['aria-live'] = 'assertive';
      attrs['aria-atomic'] = true;
      attrs['aria-label'] = 'Diagnostic message';
      break;

    case 'generation':
      attrs.role = 'status';
      attrs['aria-live'] = 'polite';
      attrs['aria-label'] = 'Generated content';
      break;

    case 'analysis':
      attrs.role = 'region';
      attrs['aria-label'] = 'AI analysis';
      break;
  }

  return attrs;
}

// Convert ARIA attributes object to JSX string
export function a11yAttributesToString(attrs: A11yAttributes): string {
  const parts: string[] = [];

  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;

    if (key === 'tabIndex') {
      parts.push(`tabIndex={${value}}`);
    } else if (key === 'aria-live' || key === 'role' || key === 'aria-current') {
      parts.push(`${key}="${value}"`);
    } else if (typeof value === 'boolean') {
      parts.push(`${key}={${value}}`);
    } else if (typeof value === 'number') {
      parts.push(`${key}={${value}}`);
    } else if (key === 'onKeyDown') {
      parts.push(`onKeyDown={handleKeyDown}`);
    } else {
      parts.push(`${key}="${value}"`);
    }
  }

  return parts.join(' ');
}

// Generate semantic HTML wrapper
export function generateSemanticWrapper(type: string, children: string, options: A11yOptions = {}): string {
  const { includeLabels = true } = options;

  const semanticTags: Record<string, string> = {
    header: 'header',
    nav: 'nav',
    main: 'main',
    aside: 'aside',
    footer: 'footer',
    section: 'section',
    article: 'article',
    figure: 'figure',
    figcaption: 'figcaption',
  };

  const tag = semanticTags[type] || 'div';
  let labelAttr = '';

  if (includeLabels) {
    const labels: Record<string, string> = {
      header: 'aria-label="Site header"',
      nav: 'aria-label="Main navigation"',
      main: 'role="main"',
      aside: 'aria-label="Sidebar"',
      footer: 'aria-label="Site footer"',
      section: 'aria-label="Section"',
      article: 'aria-label="Article"',
    };
    labelAttr = labels[type] || '';
  }

  return `<${tag} ${labelAttr}>\n${children}\n</${tag}>`;
}

// Generate keyboard navigation handlers
export function generateKeyboardHandlers(): string {
  return `// Keyboard navigation handlers
function handleKeyDown(event, action) {
  switch (event.key) {
    case 'Enter':
    case ' ':
      if (action) action();
      event.preventDefault();
      break;
    case 'Escape':
      // Handle escape (close modals, etc.)
      break;
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      // Handle arrow navigation
      break;
    case 'Home':
    case 'End':
      // Handle home/end navigation
      break;
    default:
      break;
  }
}

// Focus management
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  element.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      } else if (!e.shiftKey && document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  });
}`;
}

// Generate skip links for keyboard users
export function generateSkipLinks(): string {
  return `// Skip links for keyboard navigation
const SkipLinks = () => (
  <>
    <a
      href="#main-content"
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 'auto',
        width: 1,
        height: 1,
        overflow: 'hidden',
        zIndex: -999,
      }}
      onFocus={(e) => {
        e.target.style.left = '10px';
        e.target.style.top = '10px';
        e.target.style.width = 'auto';
        e.target.style.height = 'auto';
        e.target.style.overflow = 'visible';
        e.target.style.zIndex = 9999;
      }}
      onBlur={(e) => {
        e.target.style.left = '-9999px';
      }}
    >
      Skip to main content
    </a>
    <div id="main-content" tabIndex={-1} />
  </>
);
`;
}

// Generate focus visible styles for keyboard navigation
export function generateFocusStyles(): string {
  return `/* Focus visible styles for keyboard navigation */
*:focus-visible {
  outline: 2px solid #7c5cff;
  outline-offset: 2px;
}

/* Remove outline for mouse users */
:focus:not(:focus-visible) {
  outline: none;
}

/* High contrast focus for better visibility */
@media (prefers-contrast: high) {
  *:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 2px;
  }
}`;
}

// Generate ARIA live region components
export function generateLiveRegion(type: 'polite' | 'assertive'): string {
  return `// ARIA live region component
function LiveRegion({ children, type = 'polite' }) {
  return (
    <div
      role="status"
      aria-live={type}
      aria-atomic="true"
      aria-label="Live region"
      style={{ position: 'absolute', width: 1, height: 1, padding: 0, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}
    >
      {children}
    </div>
  );
}`;
}

// Generate screen reader only content
export function generateScreenReaderOnly(content: string): string {
  return `<span style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>${content}</span>`;
}

// Generate accessibility audit checklist
export function generateA11yChecklist(spec: DesignSpec): string {
  return `# Accessibility Checklist for ${toTitleCase(spec.name)}

## WCAG 2.1 Level ${spec.accessibility === 'high' ? 'AAA' : 'AA'} Compliance

### Perceivable
- [ ] All images have alt text or are marked as decorative
- [ ] Color contrast ratio meets WCAG ${spec.accessibility === 'high' ? 'AAA (7:1 for text, 4.5:1 for large text)' : 'AA (4.5:1 for text, 3:1 for large text)'}
- [ ] Information is not conveyed by color alone
- [ ] Text can be resized up to 200% without losing content
- [ ] Audio/video have captions and transcripts

### Operable
- [ ] All functionality is available via keyboard
- [ ] Keyboard focus is visible and follows logical order
- [ ] No keyboard traps
- [ ] Sufficient time is provided for users to read and interact
- [ ] No content flashes more than 3 times per second

### Understandable
- [ ] Page language is identified
- [ ] Content is readable and understandable
- [ ] Input errors are clearly identified and described
- [ ] Labels and instructions are provided where needed
- [ ] Error prevention and recovery for important actions

### Robust
- [ ] Markup is valid and follows HTML5 specifications
- [ ] ARIA roles are used correctly
- [ ] Custom components have proper ARIA attributes
- [ ] Name, role, and value are programmatically determinable

## Specific to This Design

### Navigation
- [ ] Skip links are provided
- [ ] Current page is clearly indicated
- [ ] Navigation landmarks are properly labeled

### Forms
- [ ] All form fields have associated labels
- [ ] Required fields are clearly marked
- [ ] Error messages are associated with their fields
- [ ] Form submission provides clear feedback

### ${spec.aiFeatures?.length ? 'AI Features' : 'Content'}
${spec.aiFeatures?.map(f => `- [ ] AI ${f} is announced to screen readers
- [ ] AI ${f} can be dismissed or ignored`).join('\n') || '- [ ] Content is structured with proper headings
- [ ] Lists are properly marked up'}

### Interactive Elements
- [ ] Buttons have descriptive labels
- [ ] Links have meaningful text
- [ ] Custom interactive elements have proper ARIA roles
- [ ] Focus order follows visual order

## Testing Recommendations

1. **Keyboard Navigation**: Navigate using only Tab, Enter, Escape, and arrow keys
2. **Screen Reader**: Test with NVDA (Windows), VoiceOver (Mac), or JAWS
3. **Color Contrast**: Verify with a contrast checker tool
4. **Zoom**: Test at 200% zoom level
5. **High Contrast Mode**: Test with OS high contrast setting enabled

## Tools
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE](https://wave.webaim.org/)
- [Lighthouse Accessibility Audit](https://developers.google.com/web/tools/lighthouse)
- [Colour Contrast Analyser](https://www.tpgi.com/color-contrast-checker/)
`;
}

// Utility function
function toTitleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
