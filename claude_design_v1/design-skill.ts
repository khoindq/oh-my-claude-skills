// Design Skill - Main entry point
// Generates JSX/HTML wireframes following the Nova wireframe pattern

import { parseRequest, needsInterview, generateInterviewQuestions, validateSpec, DesignSpec } from './parser';
import { Interviewer, formatQuestionForTool, parseUserResponse } from './interviewer';
import { generateComponent } from './generator-jsx';
import { generateVariants } from './generator-variants';
import { generateHTML, generateStandaloneHTML, generatePreviewReadme } from './generator-html';
import { writeFiles, checkOutputDir, formatWriteResult, getExistingWireframes } from './writer';

export interface DesignOptions {
  outputDir?: string;
  overwrite?: boolean;
  standalone?: boolean;
  includeReadme?: boolean;
  onInterviewQuestion?: (question: any) => Promise<string>;
}

export interface DesignResult {
  success: boolean;
  spec?: DesignSpec;
  files?: string[];
  htmlPath?: string;
  message?: string;
  interviewNeeded?: boolean;
  interviewQuestions?: any[];
}

/**
 * Main entry point for the design skill
 * @param request - Natural language description of the UI to design
 * @param options - Configuration options
 * @returns DesignResult with success status and file paths
 */
export async function design(request: string, options: DesignOptions = {}): Promise<DesignResult> {
  const {
    outputDir = '.',
    overwrite = false,
    standalone = false,
    includeReadme = true,
    onInterviewQuestion,
  } = options;

  // Parse the initial request
  let spec = parseRequest(request);

  // Check if we need more context via interview
  if (needsInterview(spec)) {
    const interviewer = new Interviewer(spec);
    const questions = generateInterviewQuestions(spec);

    return {
      success: false,
      spec,
      interviewNeeded: true,
      interviewQuestions: questions,
      message: `I need more details about your ${spec.name} design.`,
    };
  }

  // Validate the spec
  const validation = validateSpec(spec);
  if (!validation.valid) {
    return {
      success: false,
      spec,
      message: `Invalid design specification: ${validation.errors.join(', ')}`,
    };
  }

  // Check output directory
  const dirCheck = await checkOutputDir(outputDir);
  if (!dirCheck.writable) {
    return {
      success: false,
      message: `Cannot write to output directory: ${dirCheck.error}`,
    };
  }

  try {
    // Generate components (single or multiple variants)
    const components = spec.variants && spec.variants > 1
      ? generateVariants(spec)
      : [generateComponent(spec)];

    // Generate HTML
    const htmlContent = standalone
      ? generateStandaloneHTML(spec, components)
      : generateHTML(spec, components);

    // Write files
    const writeResult = await writeFiles(spec, components, htmlContent, {
      overwrite,
      outputDir,
    });

    if (!writeResult.success) {
      return {
        success: false,
        spec,
        message: `Failed to write files: ${writeResult.errors.join(', ')}`,
      };
    }

    return {
      success: true,
      spec,
      files: writeResult.files.map(f => f.path),
      htmlPath: `${outputDir}/${spec.name}-preview.html`,
      message: formatSuccessMessage(spec, writeResult),
    };
  } catch (error) {
    return {
      success: false,
      spec,
      message: `Error during design generation: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Continue an interview with user's response
 */
export async function continueInterview(
  request: string,
  spec: Partial<DesignSpec>,
  answer: string | string[]
): Promise<DesignResult> {
  const interviewer = new Interviewer(spec);
  const result = interviewer.submitAnswer(answer);

  if (result.complete) {
    // Interview complete, generate design
    const options: DesignOptions = {};
    return await design(request, options);
  }

  // Interview not complete, return next question
  return {
    success: false,
    spec: result.spec,
    interviewNeeded: true,
    interviewQuestions: [result.nextQuestion].filter(Boolean) as any[],
    message: result.message || interviewer.formatInterviewMessage(),
  };
}

/**
 * List existing wireframes
 */
export async function listWireframes(dir: string = '.'): Promise<string[]> {
  return getExistingWireframes(dir);
}

/**
 * Get available layout types
 */
export function getLayoutTypes(): string[] {
  return ['sidebar', 'topnav', 'dashboard', 'modal', 'form', 'custom'];
}

/**
 * Get available variant counts
 */
export function getVariantOptions(): string[] {
  return ['1 (single design)', '2 (A/B test)', '3 (multiple options)', '4 (full exploration)'];
}

/**
 * Get AI feature options
 */
export function getAIFeatureOptions(): string[] {
  return ['No AI features', 'AI suggestions panel', 'AI-optimized components', 'AI throughout'];
}

// Utility functions
function formatSuccessMessage(spec: DesignSpec, writeResult: any): string {
  const variants = spec.variants && spec.variants > 1 ? ` (${spec.variants} variants)` : '';
  const files = writeResult.files.map((f: any) => f.path).join(', ');
  return `✓ Generated ${spec.name} wireframe${variants}\n\nFiles created:\n  ${files}\n\nOpen ${spec.name}-preview.html in your browser to view the design.`;
}

function toTitleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Export types for use in other modules
export * from './parser';
export * from './interviewer';
export * from './primitives';
export * from './generator-jsx';
export * from './generator-variants';
export * from './generator-html';
export * from './accessibility';
export * from './writer';

// Default export for skill system
export default design;
