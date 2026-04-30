// Interviewer - Manages the interview flow for gathering missing context
import { InterviewQuestion, InterviewState, DesignSpec, generateInterviewQuestions, parseAnswer, validateSpec } from './parser';

export interface InterviewResult {
  complete: boolean;
  spec: DesignSpec;
  nextQuestion?: InterviewQuestion;
  message?: string;
}

export class Interviewer {
  private state: InterviewState;
  private allQuestions: InterviewQuestion[];

  constructor(initialSpec: Partial<DesignSpec>) {
    this.allQuestions = generateInterviewQuestions(initialSpec);
    this.state = {
      spec: initialSpec,
      questions: this.allQuestions,
      currentIndex: 0,
      answers: {},
    };
  }

  // Get the current question to ask
  getCurrentQuestion(): InterviewQuestion | null {
    if (this.state.currentIndex >= this.state.questions.length) {
      return null;
    }
    return this.state.questions[this.state.currentIndex];
  }

  // Get all remaining questions
  getRemainingQuestions(): InterviewQuestion[] {
    return this.state.questions.slice(this.state.currentIndex);
  }

  // Submit an answer to the current question
  submitAnswer(answer: string | string[]): InterviewResult {
    const currentQuestion = this.getCurrentQuestion();
    if (!currentQuestion) {
      // Interview complete
      const spec = this.buildSpec();
      const validation = validateSpec(spec);
      if (!validation.valid) {
        return {
          complete: false,
          spec,
          message: `Invalid spec: ${validation.errors.join(', ')}`,
        };
      }
      return { complete: true, spec };
    }

    // Save the answer
    this.state.answers[currentQuestion.id] = answer;

    // Update spec with the answer
    this.state.spec = parseAnswer(currentQuestion.id, answer as string, this.state.spec);

    // Move to next question
    this.state.currentIndex++;

    // Check if interview is complete
    if (this.state.currentIndex >= this.state.questions.length) {
      const spec = this.buildSpec();
      const validation = validateSpec(spec);
      if (!validation.valid) {
        return {
          complete: false,
          spec,
          message: `Invalid spec: ${validation.errors.join(', ')}`,
        };
      }
      return { complete: true, spec };
    }

    // Return next question
    return {
      complete: false,
      spec: this.buildSpec(),
      nextQuestion: this.state.questions[this.state.currentIndex],
    };
  }

  // Build the final DesignSpec from current state
  private buildSpec(): DesignSpec {
    return {
      name: this.state.spec.name || 'untitled',
      description: this.state.spec.description || '',
      layout: this.state.spec.layout,
      variants: this.state.spec.variants || 1,
      elements: this.state.spec.elements || [],
      aiFeatures: this.state.spec.aiFeatures || [],
      width: this.state.spec.width || 1280,
      height: this.state.spec.height || 800,
      reference: this.state.spec.reference,
      accessibility: this.state.spec.accessibility || 'standard',
    };
  }

  // Get the current spec (even if incomplete)
  getSpec(): Partial<DesignSpec> {
    return this.state.spec;
  }

  // Format the interview as a user-friendly message
  formatInterviewMessage(): string {
    const currentQuestion = this.getCurrentQuestion();
    if (!currentQuestion) {
      return 'Interview complete! Ready to generate design.';
    }

    let message = `I need a few more details about your design:\n\n`;
    message += `Q${this.state.currentIndex + 1}: ${currentQuestion.question}\n`;

    if (currentQuestion.options) {
      message += currentQuestion.options.map((opt, i) => {
        const letter = String.fromCharCode(65 + i); // A, B, C, ...
        return `  ${letter}. ${opt}`;
      }).join('\n');
    }

    return message;
  }

  // Get progress (0-1)
  getProgress(): number {
    return this.state.currentIndex / Math.max(this.state.questions.length, 1);
  }

  // Reset interview
  reset(): void {
    this.state.currentIndex = 0;
    this.state.answers = {};
  }
}

// Format a question for AskUserQuestion tool
export function formatQuestionForTool(question: InterviewQuestion) {
  const options = question.options?.map((opt, i) => ({
    label: opt,
    description: '',
  })) || [];

  return {
    question: question.question,
    header: question.id.charAt(0).toUpperCase() + question.id.slice(1),
    options,
    multiSelect: question.type === 'multi',
  };
}

// Create a quick interview for common scenarios
export function createQuickInterview(scenario: 'simple' | 'detailed' | 'ai-focused'): InterviewQuestion[] {
  switch (scenario) {
    case 'simple':
      return [
        {
          id: 'layout',
          question: 'What type of layout?',
          type: 'select',
          options: ['Sidebar', 'Top nav', 'Form', 'Modal'],
          required: true,
        },
        {
          id: 'variants',
          question: 'How many variants?',
          type: 'select',
          options: ['1', '2'],
          default: '1',
          required: false,
        },
      ];

    case 'detailed':
      return [
        {
          id: 'layout',
          question: 'Layout type?',
          type: 'select',
          options: ['Sidebar', 'Top nav', 'Dashboard', 'Form', 'Modal', 'Custom'],
          required: true,
        },
        {
          id: 'variants',
          question: 'Number of variants?',
          type: 'select',
          options: ['1', '2', '3', '4'],
          default: '1',
          required: false,
        },
        {
          id: 'elements',
          question: 'Key elements?',
          type: 'multi',
          options: ['Navigation', 'Forms', 'Tables', 'Charts', 'Status', 'Search', 'Cards'],
          required: true,
        },
        {
          id: 'reference',
          question: 'Reference screen?',
          type: 'select',
          options: ['Home', 'Notebook', 'SQL', 'Pipeline', 'None'],
          default: 'None',
          required: false,
        },
      ];

    case 'ai-focused':
      return [
        {
          id: 'layout',
          question: 'Layout type?',
          type: 'select',
          options: ['Sidebar', 'Top nav', 'Dashboard', 'Form'],
          required: true,
        },
        {
          id: 'aiFeatures',
          question: 'AI features?',
          type: 'select',
          options: ['None', 'Suggestions panel', 'Optimization hints', 'Full AI integration'],
          default: 'Suggestions panel',
          required: false,
        },
        {
          id: 'variants',
          question: 'Compare AI vs non-AI?',
          type: 'select',
          options: ['Yes, show both', 'No, AI only'],
          default: 'No, AI only',
          required: false,
        },
      ];

    default:
      return [];
  }
}

// Parse user response to interview question
export function parseUserResponse(response: string, question: InterviewQuestion): string | string[] {
  const trimmed = response.trim().toLowerCase();

  // Handle multi-select
  if (question.type === 'multi') {
    if (trimmed === 'all') {
      return question.options || [];
    }
    // Parse comma-separated or numbered responses
    const parts = trimmed.split(/[,;\s]+/).filter(p => p);
    return parts;
  }

  // Handle select with letter options (A, B, C, etc.)
  if (question.type === 'select' && question.options && /^[a-z]$/i.test(trimmed)) {
    const index = trimmed.charCodeAt(0) - (trimmed <= 'Z' ? 65 : 97);
    if (index >= 0 && index < question.options.length) {
      return question.options[index];
    }
  }

  // Try to match response to options
  if (question.options) {
    const match = question.options.find(opt => opt.toLowerCase().includes(trimmed) || trimmed.includes(opt.toLowerCase()));
    if (match) {
      return match;
    }
  }

  // Return as-is
  return response;
}

// Convert interview answers to a readable summary
export function summarizeAnswers(answers: Record<string, any>): string {
  const lines: string[] = [];
  for (const [key, value] of Object.entries(answers)) {
    const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
    const display = Array.isArray(value) ? value.join(', ') : value;
    lines.push(`- ${label}: ${display}`);
  }
  return lines.join('\n');
}
