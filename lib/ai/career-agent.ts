import { generateText } from './provider';
import { CAREER_PROMPT } from './prompts';

interface CareerInput {
  interests: string;
  skills: string;
  favoriteSubjects: string;
  preferredWorkStyle: string;
  targetIncome: string;
}

interface CareerOutput {
  suggestedCareers: { title: string; match: string; desc: string }[];
  roadmap: { phase: string; detail: string }[];
  skills: string[];
  exams: string[];
  disclaimer: string;
}

export async function runCareerAgent(input: CareerInput): Promise<CareerOutput> {
  const { interests, skills, favoriteSubjects, preferredWorkStyle, targetIncome } = input;

  const prompt = `Student Career Survey Data:
- Interests: ${interests}
- Current Skills: ${skills}
- Favorite Academic Subjects: ${favoriteSubjects}
- Preferred Work Style: ${preferredWorkStyle}
- Target Income Level: ${targetIncome}

Generate career recommendations, skill roadmaps, and exams to target in the requested JSON structure.`;

  try {
    const rawResponse = await generateText(prompt, CAREER_PROMPT);
    const jsonStart = rawResponse.indexOf('{');
    const jsonEnd = rawResponse.lastIndexOf('}') + 1;
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = rawResponse.substring(jsonStart, jsonEnd);
      return JSON.parse(jsonStr);
    }
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error('Failed to parse career agent JSON output, returning fallback:', error);
    return {
      suggestedCareers: [
        { title: `${favoriteSubjects.split(',')[0] || 'Technical'} Specialist`, match: "90%", desc: `Aligns with your interest in ${interests} and strength in ${favoriteSubjects}.` },
        { title: "Research Analyst", match: "80%", desc: "Perfect for students with strong analytical skills who enjoy research and analysis." }
      ],
      roadmap: [
        { phase: "Months 1-3: Core Foundations", detail: `Focus on coding, analytical thinking, and writing skills related to ${interests}.` },
        { phase: "Months 4-6: Applied Learning", detail: "Work on personal projects, build a portfolio, and register for student workshops." }
      ],
      skills: [skills.split(',')[0] || "Communication", "Problem Solving", "Critical Thinking"],
      exams: ["University Admission Tests", "Professional Certifications"],
      disclaimer: "These suggestions are purely educational recommendations. Career pathways are highly flexible, and we encourage you to seek direct mentorship."
    };
  }
}
