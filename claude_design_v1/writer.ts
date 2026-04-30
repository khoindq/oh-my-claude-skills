// File Writer - Writes generated files to disk
import { DesignSpec } from './parser';
import { GeneratedComponent } from './generator-jsx';

export interface WriteOptions {
  overwrite?: boolean;
  createBackup?: boolean;
  outputDir?: string;
  dryRun?: boolean;
}

export interface WriteResult {
  success: boolean;
  files: WrittenFile[];
  errors: string[];
  warnings: string[];
}

export interface WrittenFile {
  path: string;
  type: 'jsx' | 'html' | 'md';
  size: number;
  backedUp?: string;
}

// Write all generated files
export async function writeFiles(
  spec: DesignSpec,
  components: GeneratedComponent[],
  htmlContent: string,
  options: WriteOptions = {}
): Promise<WriteResult> {
  const {
    overwrite = false,
    createBackup = true,
    outputDir = '.',
    dryRun = false,
  } = options;

  const result: WriteResult = {
    success: true,
    files: [],
    errors: [],
    warnings: [],
  };

  // Determine file paths
  const baseName = spec.name;
  const jsxPath = `${outputDir}/${baseName}.jsx`;
  const htmlPath = `${outputDir}/${baseName}-preview.html`;
  const readmePath = `${outputDir}/${baseName}.md`;

  // Combine all component code into one file
  const jsxContent = combineComponents(spec, components);

  // Write JSX file
  try {
    const jsxResult = await writeFile(jsxPath, jsxContent, { overwrite, createBackup, dryRun });
    if (jsxResult.success) {
      result.files.push({
        path: jsxPath,
        type: 'jsx',
        size: jsxContent.length,
        backedUp: jsxResult.backupPath,
      });
    } else {
      result.errors.push(`Failed to write ${jsxPath}: ${jsxResult.error}`);
      result.success = false;
    }
  } catch (error) {
    result.errors.push(`Error writing JSX file: ${error}`);
    result.success = false;
  }

  // Write HTML file
  try {
    const htmlResult = await writeFile(htmlPath, htmlContent, { overwrite, createBackup, dryRun });
    if (htmlResult.success) {
      result.files.push({
        path: htmlPath,
        type: 'html',
        size: htmlContent.length,
        backedUp: htmlResult.backupPath,
      });
    } else {
      result.errors.push(`Failed to write ${htmlPath}: ${htmlResult.error}`);
      result.success = false;
    }
  } catch (error) {
    result.errors.push(`Error writing HTML file: ${error}`);
    result.success = false;
  }

  // Write README file
  try {
    const readmeContent = generateReadme(spec, components);
    const readmeResult = await writeFile(readmePath, readmeContent, { overwrite, createBackup, dryRun });
    if (readmeResult.success) {
      result.files.push({
        path: readmePath,
        type: 'md',
        size: readmeContent.length,
        backedUp: readmeResult.backupPath,
      });
    } else {
      result.warnings.push(`Failed to write README: ${readmeResult.error}`);
    }
  } catch (error) {
    result.warnings.push(`Error writing README: ${error}`);
  }

  return result;
}

// Combine multiple components into one JSX file
function combineComponents(spec: DesignSpec, components: GeneratedComponent[]): string {
  let content = '';

  // Header comment
  content += `// ${toTitleCase(spec.name)} — Generated Wireframes\n`;
  content += `// Layout: ${spec.layout || 'custom'}\n`;
  content += `// Variants: ${spec.variants || 1}\n`;
  content += `// Generated: ${new Date().toISOString()}\n\n`;

  // WF constants (reference, not redefining)
  content += `// This file uses WF primitives from wf-primitives.jsx\n`;
  content += `// Make sure wf-primitives.jsx is loaded before this file\n\n`;

  // Combine all component code
  content += components.map(c => c.code).join('\n\n');

  return content;
}

// Generate README content
function generateReadme(spec: DesignSpec, components: GeneratedComponent[]): string {
  return `# ${toTitleCase(spec.name)} Wireframes

## Description
${spec.description}

## Specifications
- **Layout**: ${spec.layout || 'custom'}
- **Dimensions**: ${spec.width || 1280}x${spec.height || 800}
- **Variants**: ${spec.variants || 1}
- **AI Features**: ${spec.aiFeatures?.length ? spec.aiFeatures.join(', ') : 'None'}
- **Accessibility**: ${spec.accessibility || 'standard'}

## Components
${components.map((c, i) => `- **${c.name}**: ${spec.variants && spec.variants > 1 ? `Variant ${String.fromCharCode(65 + i)}` : 'Main component'}`).join('\n')}

## How to Use

### In the Design Canvas
1. Open \`Nova Wireframes.html\` or create a new HTML file
2. Load the dependencies:
   \`\`\`html
   <script type="text/babel" src="wf-primitives.jsx"></script>
   <script type="text/babel" src="${spec.name}.jsx"></script>
   \`\`\`
3. Use in your DCSection:
   \`\`\`jsx
   <DCSection id="${spec.name}" title="${toTitleCase(spec.name)}">
     ${components.map((c, i) => `<DCArtboard id="${String.fromCharCode(97 + i)}" label="${spec.variants && spec.variants > 1 ? `Variant ${String.fromCharCode(65 + i)}` : 'Wireframe'}" width={${spec.width || 1280}} height={${spec.height || 800}}>
       <${c.name} />
     </DCArtboard>`).join('\n    ')}
   </DCSection>
   \`\`\`

### Standalone Preview
Open \`${spec.name}-preview.html\` in any modern browser.

## Customization
To customize a component:
1. Copy the component code from \`${spec.name}.jsx\`
2. Modify the JSX as needed
3. Remember to use inline styles: \`style={{ property: value }}\`
4. Use WF primitives for consistent styling

## Design Tokens
Available colors (from wf-primitives.jsx):
- \`WF.ink\` - Primary text (#1f1d1a)
- \`WF.ink2\` - Secondary text (#3a3633)
- \`WF.ink3\` - Muted text (#6b6660)
- \`WF.paper\` - Background (#fbfaf6)
- \`WF.paperLine\` - Borders (#ebe7df)
- \`WF.ai\` - AI accent (#7c5cff)
- \`WF.aiSoft\` - AI background (#efeaff)
- \`WF.ok\` - Success (#3a8a5f)
- \`WF.warn\` - Warning (#e8a23a)
- \`WF.bad\` - Error (#c2483a)

## Available Primitives
- \`SBox\` - Sketchy container
- \`SBtn\` - Sketchy button
- \`H\` - Handwritten text
- \`TopBar\` - Application header
- \`NavItem\` - Sidebar navigation
- \`Sparkle\` - AI icon
- \`AIChip\` - AI badge
- \`BarChart\`, \`LineChart\`, \`Spark\` - Charts
- And more from wf-primitives.jsx

## Generated by Design Skill
${new Date().toISOString()}
`;
}

// Write a single file
async function writeFile(
  path: string,
  content: string,
  options: { overwrite?: boolean; createBackup?: boolean; dryRun?: boolean }
): Promise<{ success: boolean; backupPath?: string; error?: string }> {
  const { overwrite = false, createBackup = true, dryRun = false } = options;

  // In dry run mode, just check if the write would succeed
  if (dryRun) {
    return { success: true };
  }

  try {
    // Check if file exists
    const exists = await fileExists(path);

    if (exists && !overwrite) {
      return {
        success: false,
        error: 'File already exists. Use overwrite option to replace.',
      };
    }

    // Create backup if needed
    let backupPath: string | undefined;
    if (exists && createBackup) {
      backupPath = await createBackupFile(path);
    }

    // Write the file
    await Deno.writeTextFile(path, content);

    return { success: true, backupPath };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// Check if a file exists
async function fileExists(path: string): Promise<boolean> {
  try {
    await Deno.stat(path);
    return true;
  } catch {
    return false;
  }
}

// Create a backup file
async function createBackupFile(originalPath: string): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const backupPath = `${originalPath}.bak-${timestamp}`;

  try {
    const content = await Deno.readTextFile(originalPath);
    await Deno.writeTextFile(backupPath, content);
    return backupPath;
  } catch (error) {
    // If backup fails, continue without it
    console.warn(`Failed to create backup: ${error}`);
    return '';
  }
}

// Format file size for display
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Format write result for display
export function formatWriteResult(result: WriteResult): string {
  const lines: string[] = [];

  if (result.success) {
    lines.push('✓ Files written successfully:');
    result.files.forEach(f => {
      lines.push(`  ${f.path} (${formatFileSize(f.size)})`);
      if (f.backedUp) {
        lines.push(`    → Backup: ${f.backedUp}`);
      }
    });
  } else {
    lines.push('✗ Failed to write files:');
    result.errors.forEach(e => lines.push(`  ✗ ${e}`));
  }

  if (result.warnings.length > 0) {
    lines.push('\nWarnings:');
    result.warnings.forEach(w => lines.push(`  ⚠ ${w}`));
  }

  return lines.join('\n');
}

// Check if output directory exists and is writable
export async function checkOutputDir(dir: string): Promise<{ exists: boolean; writable: boolean; error?: string }> {
  try {
    await Deno.stat(dir);
    // Directory exists, check if we can write to it
    const testFile = `${dir}/.design-skill-test-${Date.now()}`;
    await Deno.writeTextFile(testFile, 'test');
    await Deno.remove(testFile);
    return { exists: true, writable: true };
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      // Directory doesn't exist
      try {
        await Deno.mkdir(dir, { recursive: true });
        return { exists: false, writable: true };
      } catch (mkdirError) {
        return {
          exists: false,
          writable: false,
          error: `Cannot create directory: ${mkdirError}`,
        };
      }
    }
    return {
      exists: true,
      writable: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// Get list of existing wireframe files in directory
export async function getExistingWireframes(dir: string = '.'): Promise<string[]> {
  try {
    const entries = await Deno.readDir(dir);
    const jsxFiles: string[] = [];

    for await (const entry of entries) {
      if (entry.isFile && entry.name.endsWith('.jsx') && entry.name !== 'wf-primitives.jsx' && entry.name !== 'design-canvas.jsx') {
        jsxFiles.push(entry.name);
      }
    }

    return jsxFiles.sort();
  } catch {
    return [];
  }
}

// Clean up old backup files (keep last N)
export async function cleanupOldBackups(dir: string = '.', keep: number = 5): Promise<{ cleaned: number; errors: string[] }> {
  const errors: string[] = [];
  let cleaned = 0;

  try {
    const entries = await Deno.readDir(dir);
    const backupFiles: { name: string; mtime: Date }[] = [];

    for await (const entry of entries) {
      if (entry.isFile && entry.name.endsWith('.bak-')) {
        const info = await Deno.stat(`${dir}/${entry.name}`);
        backupFiles.push({ name: entry.name, mtime: info.mtime ?? new Date() });
      }
    }

    // Sort by modification time, oldest first
    backupFiles.sort((a, b) => a.mtime.getTime() - b.mtime.getTime());

    // Delete old backups
    const toDelete = backupFiles.slice(0, Math.max(0, backupFiles.length - keep));
    for (const file of toDelete) {
      try {
        await Deno.remove(`${dir}/${file.name}`);
        cleaned++;
      } catch (error) {
        errors.push(`Failed to delete ${file.name}: ${error}`);
      }
    }
  } catch (error) {
    errors.push(`Error during cleanup: ${error}`);
  }

  return { cleaned, errors };
}

// Utility function
function toTitleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Deno types (for type checking)
declare namespace Deno {
  interface FileStat {
    mtime: Date | null;
  }
}
