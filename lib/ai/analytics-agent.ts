import { generateText } from './provider';
import { ANALYTICS_PROMPT } from './prompts';

interface AnalyticsInput {
  quizAttempts: any[];
  progress: any[];
}

interface AnalyticsOutput {
  weakAreas: string[];
  strongAreas: string[];
  nextStudyPlan: string[];
}

export async function runAnalyticsAgent(input: AnalyticsInput): Promise<AnalyticsOutput> {
  const { quizAttempts, progress } = input;

  const prompt = `Student Historical Data:
Quiz Attempts:
${JSON.stringify(quizAttempts.map(q => ({ title: q.quiz.title, score: q.score, accuracy: q.accuracy })))}

Subject Progress Log:
${JSON.stringify(progress.map(p => ({ subject: p.subject.name, chapter: p.chapter.title, mastery: p.masteryScore, weakness: p.weaknessScore })))}

Analyze this data and output weak areas, strong areas, and a structured study plan for next week in JSON format.`;

  try {
    const rawResponse = await generateText(prompt, ANALYTICS_PROMPT);
    const jsonStart = rawResponse.indexOf('{');
    const jsonEnd = rawResponse.lastIndexOf('}') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse analytics agent JSON output, returning fallback:', error);
    return {
      weakAreas: ["Topics requiring multi-step numerical calculation", "Advanced derivations"],
      strongAreas: ["Conceptual questions", "Basic structural formulas"],
      nextStudyPlan: [
        "Dedicate 30 minutes tomorrow to practicing 5 mechanics exercises.",
        "Take a practice quiz on algebra chapters.",
        "Use flashcards to recall key definitions in weak sections."
      ]
    };
  }
}
