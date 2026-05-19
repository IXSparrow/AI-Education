import { generateText } from './provider';
import { ASSESSMENT_PROMPT } from './prompts';

interface AssessmentInput {
  subject: string;
  chapter: string;
  difficulty: string; // 'Easy' | 'Medium' | 'Hard'
  studentWeakness?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export async function runAssessmentAgent(input: AssessmentInput): Promise<QuizQuestion[]> {
  const { subject, chapter, difficulty, studentWeakness = '' } = input;

  const prompt = `Subject: ${subject}
Chapter: ${chapter}
Difficulty Level: ${difficulty}
Student Weak Areas (prioritize questions on these if provided): ${studentWeakness}

Generate exactly 3 multiple-choice questions for this topic in JSON format. Match the difficulty closely. Ensure only one correct option and detailed explanations.`;

  try {
    const rawResponse = await generateText(prompt, ASSESSMENT_PROMPT);
    // Find JSON block if AI outputs markdown formatting
    const jsonStart = rawResponse.indexOf('[');
    const jsonEnd = rawResponse.lastIndexOf(']') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse assessment agent JSON output, returning fallback:', error);
    // Return standard fallback questions
    return [
      {
        question: `Solve this ${difficulty} level problem in ${chapter} (${subject}): Which of the following best describes the core principle of this topic?`,
        options: ["Option A: Prime Cause", "Option B: Secondary effect", "Option C: Interdependent variables", "Option D: None of the above"],
        answer: "Option A: Prime Cause",
        explanation: `In ${chapter}, the primary focal point is establishing the core relationships, which makes Option A correct.`
      },
      {
        question: `Under ${difficulty} conditions in ${chapter}, which variable shows direct proportionality?`,
        options: ["Speed", "Inertia", "Force", "Friction"],
        answer: "Force",
        explanation: "As acceleration increases, the force required scales proportionally."
      }
    ];
  }
}
