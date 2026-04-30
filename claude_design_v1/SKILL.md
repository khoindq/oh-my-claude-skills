# claude_design_v1

Generates JSX/HTML wireframes with a hand-drawn sketchy aesthetic. A general-purpose wireframe design skill that produces interactive React components using sketch-style UI primitives.

## Purpose

This skill transforms natural language UI requests into:
- **JSX components** using the WF primitives pattern
- **New `<DCSection>` blocks** wired into the project's existing main preview HTML (served over HTTP)
- **Multiple variants** for A/B testing different layouts
- **Accessible wireframes** with ARIA attributes and semantic HTML

## Usage

### Basic Syntax

```
design: [description of UI you want]
```

### Examples

```
design: Create a login page with email, password, and forgot password link

design: Design a settings page with sidebar navigation and sections for profile, notifications, and security

design: Create a data table with 3 variants - classic, compact, and AI-enhanced

design: Generate a modal dialog for confirming deletion with warning text
```

### With Full Specification

```
design: Generate a dashboard with:
- Top navigation bar with workspace switcher
- Left sidebar with navigation items (Home, Projects, Settings)
- Main content area with 4 metric cards
- Line chart showing trends
- Table with recent activity
- 2 variants: sidebar vs topnav layouts
- Include AI suggestions on the table
```

## Interview Flow

If your request lacks context, the skill will ask clarifying questions:

| Question | Purpose |
|----------|---------|
| Layout type? | Sidebar, Topnav, Dashboard, Modal, Form, Custom |
| How many variants? | 1-4 variants for A/B testing |
| AI features? | Where to add AI suggestions/components |
| Reference screen? | Pattern from existing screens to follow |
| Key elements? | Navigation, forms, tables, charts, indicators |

## Bootstrapping a fresh project (no existing wireframes)

Before generating any new screen, **check if the project already has the canonical files**. If any are missing, copy them from this skill's `templates/` folder so the visual style stays consistent across projects.

Required files at the project root:
| File | Purpose |
|---|---|
| `wf-primitives.jsx` | All sketchy primitives (`SBox`, `SBtn`, `H`, `Sparkle`, …) and the `WF` color/font palette |
| `design-canvas.jsx` | `DesignCanvas` / `DCSection` / `DCArtboard` / `DCPostIt` aggregator with focus + reorder |
| `tweaks-panel.jsx` | Optional dev tweaks panel (copy too if it exists in the template) |
| `<main-preview-file>.html` | Aggregator HTML (e.g. `wireframes.html`) that loads the three JSX files and renders `<App/>` |

Bootstrap procedure:
```bash
SKILL_DIR="$HOME/.claude/skills/claude_design_v1/templates"
PROJECT_ROOT="$(pwd)"   # or wherever the project lives

# Copy primitives + canvas (do not overwrite if already present)
for f in wf-primitives.jsx design-canvas.jsx tweaks-panel.jsx; do
  [ -f "$PROJECT_ROOT/$f" ] || cp "$SKILL_DIR/$f" "$PROJECT_ROOT/$f"
done

# Bootstrap the main preview HTML if none exists
if ! ls "$PROJECT_ROOT"/*.html 2>/dev/null | xargs grep -l "design-canvas.jsx" >/dev/null 2>&1; then
  sed "s/{{PROJECT_NAME}}/$(basename "$PROJECT_ROOT")/g" \
    "$SKILL_DIR/main-preview.html" > "$PROJECT_ROOT/wireframes.html"
fi
```

After bootstrap, the project has the same hand-drawn style as any other project using this skill. Then proceed with the normal "Wire the new screen" flow below.

**Style consistency rule:** never re-author primitives inline in a screen file. If a primitive is missing, add it to `wf-primitives.jsx` (so all screens benefit) instead of inlining one-off SVGs. The `WF` palette is the single source of truth for colors, fonts, and AI accents.

## Output Files

### 1. `{name}.jsx`
React component following the WF sketchy primitives pattern:
- Uses inline styles (`style={{...}}`) - NOT Tailwind
- Imports from wf-primitives.jsx
- Exports via `Object.assign(window, {...})`
- Includes JSDoc comments

### 2. Wire the new screen into the existing main preview
- Detect the project's main preview HTML (the one that already aggregates `<DCSection>` blocks — usually the only `*.html` at the project root that loads `design-canvas.jsx` + `wf-primitives.jsx`)
- Add `<script type="text/babel" src="{name}.jsx"></script>` near the other screen scripts
- **Insert the new `<DCSection>` at the TOP of `<App/>`** — immediately after `<DesignCanvas>`, BEFORE all existing sections. This ensures the user sees the freshly-generated screen first, instead of having to scroll past the entire existing canvas to find it (the canvas can be very tall — 7+ sections × 4 variants × 800px each).
- Mark the new section visually so it's easy to spot, e.g. append `✨ NEW` (or similar) to its `title` prop. Remove the marker on the next iteration.
- **Do NOT create a separate `{name}-preview.html`** — the main preview is the single source of truth
- After opening the browser, also append `#<section-id>` to the URL so the page auto-scrolls to the new section even if the user has cached scroll position:
  ```bash
  open "http://localhost:8765/<main-preview-file>.html?v=$(date +%s)#<section-id>"
  ```
  The `?v=<timestamp>` busts the browser cache; the `#<section-id>` jumps to the new content.

### 3. `{name}.md` (optional)
Design documentation:
- Design decisions
- Variant descriptions
- Accessibility notes

## Serving & opening (REQUIRED)

`type="text/babel"` with external `src=` files **must be loaded over HTTP**, not `file://`.
Opening the HTML directly will fail silently (Babel can't fetch the JSX modules cross-origin).

After generating files, ALWAYS:

1. **Start a local HTTP server** in the project root (idempotent — only start if not already up):
   ```bash
   PORT=8765
   lsof -i :$PORT >/dev/null 2>&1 || \
     (cd "<project-root>" && python3 -m http.server $PORT >/tmp/wf-server-$PORT.log 2>&1 &)
   ```
2. **Open ONLY the main preview** (the project's aggregator HTML), via the server URL — never the file path, never a per-screen preview:
   ```bash
   # url-encode spaces in the filename
   open "http://localhost:8765/<main-preview-file>.html"
   ```
3. Don't open `{name}.jsx`, `{name}-preview.html`, or any per-feature HTML. The user reviews everything inside the main preview.

Port convention: **8765** by default. If taken, fall back to 8766/8767 and update the `open` URL accordingly. This skill is project-agnostic — never hardcode a project name, brand, or filename in the skill itself; resolve them from the current repo.

## WF Primitives Reference

### Color Palette

```javascript
const WF = {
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
  hand: "'Caveat', ...",         // Handwritten font
  head: "'Architects Daughter', ...", // Heading font
  mono: "'JetBrains Mono', ...",   // Code font
  body: "'Architects Daughter', ...", // Body font
};
```

### Container Primitives

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `SBox` | Sketchy box, main container | `w`, `h`, `r`, `fill`, `stroke`, `accent` |
| `DCSection` | Design canvas section | `id`, `title`, `subtitle` |
| `DCArtboard` | Artboard wrapper | `id`, `label`, `width`, `height` |
| `TopBar` | Application header | `w`, `h`, `title`, `breadcrumbs`, `right`, `env` |
| `CatalogPanel` | Left sidebar catalog | `width`, `height`, `activeTable` |

### Text Primitives

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `H` | Handwritten text | `size`, `color`, `weight`, `font` |
| `AIChip` | AI feature badge | `size`, `w` |
| `Callout` | Yellow note/callout | `w`, `color` |

### Interactive Primitives

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `SBtn` | Sketchy button | `w`, `h`, `fill`, `stroke`, `color`, `accent` |
| `Tab` | Tab switcher | `active`, `w`, `h` |
| `NavItem` | Sidebar navigation | `active`, `icon`, `w`, `indent`, `sparkle` |
| `WorkspaceSwitcher` | Environment selector | `env`, `name` |

### Visual Primitives

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `Squiggle` | Wavy placeholder | `w`, `h`, `color`, `density` |
| `XBox` | X-pattern placeholder | `w`, `h`, `label` |
| `BarChart` | Bar chart | `w`, `h`, `bars`, `color`, `accent` |
| `LineChart` | Line chart | `w`, `h`, `points`, `color`, `accent`, `fill` |
| `Spark` | Sparkline | `w`, `h`, `points`, `color` |

### Indicators

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `Sparkle` | AI star icon | `size`, `color` |
| `CodeLines` | Code representation | `w`, `h`, `lines`, `color`, `accent` |

### Decorations

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `SLine` | Sketchy wavy line | `w`, `h`, `stroke` |
| `SHr` | Horizontal divider | `w`, `stroke`, `dashed` |

## Code Patterns

### Layout: Sidebar + Main Content

```jsx
<div style={{ display: 'flex', height: '100%' }}>
  {/* Sidebar */}
  <div style={{ width: 200, borderRight: `1px solid ${WF.paperLine}` }}>
    <NavItem icon="⌂" active w={200}>Home</NavItem>
    <NavItem icon="▤" w={200}>Projects</NavItem>
    <NavItem icon="≡" w={200}>Settings</NavItem>
  </div>

  {/* Main */}
  <div style={{ flex: 1, padding: 24 }}>
    <H size={24} weight={600}>Page Title</H>
    {/* Content */}
  </div>
</div>
```

### Card Grid

```jsx
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
  {[
    { title: 'Pipelines', value: '47', status: 'OK' },
    { title: 'Tables', value: '1,284', status: 'OK' },
    { title: 'Queries', value: '23', status: 'WARN' },
    { title: 'Alerts', value: '2', status: 'BAD' },
  ].map(item => (
    <SBox key={item.title} w={236} h={120} r={4}>
      <div style={{ position: 'absolute', inset: 0, padding: 12 }}>
        <H size={12} color={WF.ink3}>{item.title}</H>
        <H size={28} weight={600} style={{ marginTop: 4 }}>{item.value}</H>
        <H size={12} color={item.status === 'OK' ? WF.ok : WF.bad} style={{ marginTop: 4 }}>
          {item.status}
        </H>
      </div>
    </SBox>
  ))}
</div>
```

### Form Field

```jsx
<div style={{ marginBottom: 16 }}>
  <H size={12} color={WF.ink3} style={{ marginBottom: 4 }}>Email</H>
  <SBox w="100%" h={32} r={4}>
    <div style={{ position: 'absolute', inset: 0, padding: '0 10px', display: 'flex', alignItems: 'center' }}>
      <span style={{ color: WF.ink3 }}>sam@acme.com</span>
    </div>
  </SBox>
</div>
```

### AI Suggestion Box

```jsx
<div style={{ padding: '6px 10px', background: WF.aiSoft, borderLeft: `2px solid ${WF.ai}`, marginTop: 12 }}>
  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
    <Sparkle size={11}/>
    <div>
      <H size={11} color={WF.ai} weight={600}>AI suggestion</H>
      <H size={12} color={WF.ink2} style={{ marginTop: 2 }}>
        Consider adding indexes on user_id for faster lookups.
      </H>
    </div>
  </div>
</div>
```

### Data Table

```jsx
<SBox w="100%" h={400} r={3}>
  <div style={{ position: 'absolute', inset: 0, padding: 14 }}>
    {/* Header */}
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px', gap: 10, paddingBottom: 8, borderBottom: `1px dashed ${WF.paperLine}` }}>
      {['Name', 'Status', 'Date', ''].map(h => (
        <H key={h} size={11} color={WF.ink3} font={WF.head}>{h}</H>
      ))}
    </div>
    {/* Rows */}
    {[
      { name: 'orders_pipeline', status: 'OK', date: '2h ago', color: WF.ok },
      { name: 'customer_360', status: 'FAIL', date: '4h ago', color: WF.bad },
      { name: 'daily_revenue', status: 'OK', date: '8h ago', color: WF.ok },
    ].map(row => (
      <div key={row.name} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px', gap: 10, padding: '8px 0', borderBottom: `1px dashed ${WF.paperLine}` }}>
        <H size={12}>{row.name}</H>
        <H size={12} color={row.color}>{row.status}</H>
        <H size={12} color={WF.ink3}>{row.date}</H>
      </div>
    ))}
  </div>
</SBox>
```

### Modal/Dialog

```jsx
<div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  <SBox w={400} h={240} r={6} fill={WF.paper}>
    <div style={{ position: 'absolute', inset: 0, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <H size={18} weight={600}>Delete Pipeline</H>
        <span style={{ fontSize: 20, cursor: 'pointer' }}>×</span>
      </div>
      <H size={13} color={WF.ink2} style={{ lineHeight: 1.5 }}>
        Are you sure you want to delete this pipeline? This action cannot be undone.
      </H>
      <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
        <SBtn w={70} h={28}>Cancel</SBtn>
        <SBtn w={80} h={28} fill={WF.bad} color={WF.paper}>Delete</SBtn>
      </div>
    </div>
  </SBox>
</div>
```

## Accessibility Guidelines

### ARIA Roles

```jsx
// Button
<SBtn role="button" aria-label="Save changes" tabIndex={0}>Save</SBtn>

// Navigation
<nav aria-label="Main navigation">
  <NavItem aria-current="page">Home</NavItem>
</nav>

// Main content
<main aria-label="Pipeline details">
  {/* Content */}
</main>

// Complementary (sidebar)
<aside aria-label="Navigation">
  {/* Sidebar content */}
</aside>

// Live region for AI
<div role="status" aria-live="polite" aria-atomic="true">
  <Sparkle size={11}/> AI suggestion...
</div>
```

### Semantic HTML

```jsx
// Use semantic elements
<header><TopBar .../></header>
<nav><NavItem .../></nav>
<main><div>{/* content */}</div></main>
<aside><CatalogPanel .../></aside>
<footer><H size={12}>© 2024</H></footer>
```

### Keyboard Navigation

```jsx
// Add tabIndex for keyboard focus
<div tabIndex={0} onKeyPress={(e) => e.key === 'Enter' && handleClick()}>
  Clickable div
</div>
```

### Color Contrast

- Use `WF.ink` for primary text (meets WCAG AA)
- Use `WF.ink2` for secondary text
- Ensure `WF.ai` on `WF.paper` has sufficient contrast
- Add border emphasis for low-contrast elements

## Variant Patterns

### Variant A: Classic Sidebar
```jsx
// Traditional sidebar on left, main content on right
<div style={{ display: 'flex' }}>
  <div style={{ width: 200 }}>{/* sidebar */}</div>
  <div style={{ flex: 1 }}>{/* main */}</div>
</div>
```

### Variant B: AI-First
```jsx
// Large AI chat input at top, content below
<div style={{ display: 'flex', flexDirection: 'column' }}>
  <div style={{ padding: 40, textAlign: 'center' }}>{/* AI input */}</div>
  <div style={{ flex: 1 }}>{/* content */}</div>
</div>
```

### Variant C: Dense/Command Palette
```jsx
// Narrow left rail, dense content
<div style={{ display: 'flex' }}>
  <div style={{ width: 56 }}>{/* icons only */}</div>
  <div style={{ flex: 1 }}>{/* dense content */}</div>
</div>
```

### Variant D: Project/Cards
```jsx
// Grid of project cards
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
  {/* cards */}
</div>
```

## Naming Conventions

| Type | Format | Example |
|------|--------|---------|
| File name | kebab-case | `user-settings.jsx` |
| Component name | PascalCase | `UserSettings` |
| Component variants | PascalCase + letter | `UserSettingsA`, `UserSettingsB` |
| IDs | kebab-case | `user-settings`, `user-settings-a` |

## File Structure Reference

### Core Files (Read-Only — assumed to exist in any project using this skill)
- `wf-primitives.jsx` - UI primitives
- `design-canvas.jsx` - Canvas wrapper
- `<main-preview-file>.html` - Aggregator HTML at the project root

### Reference Screens
- Any existing `screens-*.jsx` (or similar) at the project root — read these first to learn the project's conventions, voice, and density before generating new screens

### Generated Files
- `{name}.jsx` - New screen component (added as a `<script>` inside the project's main preview HTML)

### Do NOT generate
- `{name}-preview.html` per-feature previews — the main preview is the single entrypoint
- Any new `*.html` file at all — wire into the existing main preview instead

## Best Practices

1. **Always use inline styles** - `style={{...}}`, NOT Tailwind classes
2. **Reuse primitives** - Don't recreate what exists in wf-primitives.jsx
3. **Include accessibility** - ARIA labels, semantic HTML
4. **Follow the hand-drawn aesthetic** - Use SBox, SBtn with default settings
5. **Mark AI features clearly** - Use Sparkle component and WF.ai colors
6. **Export correctly** - `Object.assign(window, { ComponentName })`
7. **Add JSDoc comments** - Describe the component purpose
8. **Use semantic icons** - Choose appropriate Unicode symbols for NavItem icons
9. **Consider responsive** - Use percentages for widths when appropriate
10. **Test in browser** - Always over HTTP (`http://localhost:8765/...`), never `file://` — Babel can't fetch external `.jsx` modules cross-origin
11. **Insert new sections at the TOP** of `<App/>` and tag with `✨ NEW` so the user spots them immediately; remove the tag on the next iteration

## Troubleshooting

### HTML doesn't render / new section invisible
- **Most common: opened via `file://` instead of `http://`.** External `type="text/babel"` scripts fail silently over `file://`. Start the local server and reopen via `http://localhost:8765/...`.
- Browser cached the old HTML — append `?v=$(date +%s)` to the URL to bust cache.
- Section is at the bottom of a tall canvas — confirm it's inserted at the TOP of `<App/>`, and append `#<section-id>` to scroll there.
- Check that all script tags point to correct files
- Verify React and Babel CDN links
- Check browser console for errors

### JSX syntax error
- Ensure all tags are properly closed
- Check for reserved keywords (use `className` not `class`)
- Verify style object syntax

### Primitives not found
- Make sure wf-primitives.jsx is loaded before your component
- Check that Object.assign(window, {...}) is called at the end

### Layout doesn't look right
- Verify width/height values are numbers (not strings with units)
- Check that display: 'flex' is used for layouts
- Ensure borderRight/borderBottom syntax is correct

## Future Enhancements

- Support for responsive breakpoints
- Dark mode variants
- Component export to Figma/Sketch
- Design system documentation generation
- Interactive prototype generation
- Accessibility audit reports
