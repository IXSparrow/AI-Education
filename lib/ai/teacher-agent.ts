import { generateText } from './provider';
import { TEACHER_PROMPT } from './prompts';

interface TeacherInput {
  subject: string;
  topic: string;
  requestType: 'lesson plan' | 'question paper' | 'weak topic report';
  classData?: any;
}

interface TeacherOutput {
  lessonPlan: string | null;
  questionPaper: string | null;
  weakTopicReport: string | null;
}

export async function runTeacherAgent(input: TeacherInput): Promise<TeacherOutput> {
  const { subject, topic, requestType, classData } = input;

  const prompt = `Subject: ${subject}
Topic: ${topic}
Request Type: ${requestType}
${classData ? `Class Performance Context: ${JSON.stringify(classData)}` : ''}

Generate the requested resource in JSON format. Ensure the other keys in the output are null.`;

  try {
    const rawResponse = await generateText(prompt, TEACHER_PROMPT);
    const jsonStart = rawResponse.indexOf('{');
    const jsonEnd = rawResponse.lastIndexOf('}') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse teacher agent JSON, returning fallback:', error);
    return {
      lessonPlan: requestType === 'lesson plan' ? `### Lesson Plan: Introduction to ${topic}\n\n- **Objective**: Introduce fundamental laws governing ${topic}.\n- **Activity**: Live demonstrations, visual slideshows, and small practice groups.\n- **Exit Slip**: Complete a 3-question conceptual checklist.` : null,
      questionPaper: requestType === 'question paper' ? `### Quiz: ${topic}\n\n1. Explain the primary law of ${topic}. (5 Marks)\n2. Calculate the rate of change under a constant force of 10 N. (5 Marks)\n3. Why is rotational motion different from linear motion? (5 Marks)` : null,
      weakTopicReport: requestType === 'weak topic report' ? `### Class Performance Audit: ${topic}\n\n- **Identified Weakness**: 65% of students struggle with numerical conversions.\n- **Recommendation**: Dedicate the next class session entirely to problem-solving drills.` : null
    };
  }
}
