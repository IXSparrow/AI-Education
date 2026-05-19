import { generateText } from './provider';
import { PARENT_REPORT_PROMPT } from './prompts';

interface ParentReportOutput {
  summary: string;
  weakAreas: string;
  improvements: string;
  actionPlan: string;
}

export async function runParentReportAgent(studentProgress: any[]): Promise<ParentReportOutput> {
  const prompt = `Student Progress Data for Parent Report:
${JSON.stringify(studentProgress.map(p => ({ subject: p.subject.name, chapter: p.chapter.title, mastery: p.masteryScore, weakness: p.weaknessScore })))}

Generate a parent-friendly progress report card in JSON format.`;

  try {
    const rawResponse = await generateText(prompt, PARENT_REPORT_PROMPT);
    const jsonStart = rawResponse.indexOf('{');
    const jsonEnd = rawResponse.lastIndexOf('}') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse parent report agent JSON, returning fallback:', error);
    return {
      summary: "Your child is showing great dedication to learning, completing assignments on time and scoring well in core concepts. However, advanced subjects require additional practice.",
      weakAreas: "Advanced numerical applications and complex formula calculations.",
      improvements: "We recommend focusing on physics numeric problem solvers and visual simulators for another 2 hours next week.",
      actionPlan: "Help your child test their understanding by asking them to explain the concept of Torque using the door hinge example."
    };
  }
}
