import { generateText } from './provider';
import { TUTOR_PROMPT } from './prompts';

interface TutorInput {
  studentProfile: {
    grade: string;
    board: string;
    learningStyle: string;
    goals: string;
    weakSubjects: string;
    strongSubjects: string;
  } | null;
  subject: string;
  grade: string;
  question: string;
  explanationMode: string; // 'simple' | 'detailed' | 'example' | 'exam'
  history?: { role: string; content: string }[];
}

export async function runTutorAgent(input: TutorInput): Promise<string> {
  const { studentProfile, subject, grade, question, explanationMode, history = [] } = input;

  const profileContext = studentProfile
    ? `Student Grade: ${studentProfile.grade}
Student Board: ${studentProfile.board}
Learning Style: ${studentProfile.learningStyle}
Academic Goals: ${studentProfile.goals}
Weak Areas: ${studentProfile.weakSubjects}
Strong Areas: ${studentProfile.strongSubjects}`
    : `Student Grade: ${grade}
Subject: ${subject}`;

  const modeInstructions = {
    simple: 'Provide a simple, clear explanation suitable for a beginner, avoiding excessive jargon.',
    detailed: 'Provide a rigorous, detailed step-by-step academic explanation covering core principles.',
    example: 'Focus heavily on real-world examples, analogies, and visual metaphors to explain the concept.',
    exam: 'Tailor the explanation to exam scoring rubrics, highlight common mistakes, and explain how to write the answers to score full marks.'
  }[explanationMode] || 'Provide a balanced conceptual explanation.';

  // Build conversation history
  const historyText = history.length > 0 
    ? history.map(msg => `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}`).join('\n')
    : '';

  const prompt = `${profileContext}

Current Subject: ${subject}
Explanation Mode requested: ${explanationMode} (${modeInstructions})

${historyText ? `Recent Chat History:\n${historyText}\n` : ''}
Student's New Question/Doubt:
"${question}"

Please provide your response. Remember to teach the concept, explain step-by-step, ask a mini check-in question, and end with a "Practice this yourself" exercise. Do not give the final answer away if they asked for homework/solution.`;

  return await generateText(prompt, TUTOR_PROMPT);
}
