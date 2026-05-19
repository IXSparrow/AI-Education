import { generateText } from './provider';
import { NOTES_PROMPT } from './prompts';

interface NotesOutput {
  summary: string;
  notes: string;
  flashcards: { front: string; back: string }[];
  importantQuestions: { question: string; answer: string }[];
}

export async function runNotesAgent(content: string): Promise<NotesOutput> {
  const prompt = `Raw Content / Input Materials:
"""
${content}
"""

Generate study notes, summary, flashcards, and key questions in the requested JSON structure.`;

  try {
    const rawResponse = await generateText(prompt, NOTES_PROMPT);
    const jsonStart = rawResponse.indexOf('{');
    const jsonEnd = rawResponse.lastIndexOf('}') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse notes agent JSON output, returning fallback:', error);
    return {
      summary: "This study note summarizes key points from the provided material, focusing on foundational explanations, concepts, and key definitions.",
      notes: `### Study Notes: Core Concepts\n\n- **Main Topic**: Foundation of the analyzed material.\n- **Key Point 1**: Understanding basic mechanisms is critical before moving to advanced calculations.\n- **Key Point 2**: Make sure to practice active recall on definitions and formula applications.\n\n### Additional Detail\n${content.substring(0, 500)}...`,
      flashcards: [
        { front: "What is the primary theme of the notes?", back: "The fundamental mechanics and practical applications of the provided material." },
        { front: "What is the best way to study this?", back: "By using active recall, solving check-in questions, and reviewing flashcards daily." }
      ],
      importantQuestions: [
        { question: "Can you summarize the core concept in one question?", answer: "Yes, it is about understanding how variables interact in physical or mathematical systems." }
      ]
    };
  }
}
