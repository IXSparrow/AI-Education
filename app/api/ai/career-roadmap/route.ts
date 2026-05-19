import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { runCareerAgent } from '@/lib/ai/career-agent';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    let studentId: string;

    if (!user) {
      // Fallback for demo testing
      const testStudent = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
      if (testStudent) {
        studentId = testStudent.id;
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      studentId = user.id;
    }

    const { interests, skills, favoriteSubjects, preferredWorkStyle, targetIncome } = await req.json();

    if (!interests || !skills || !favoriteSubjects) {
      return NextResponse.json({ error: 'Interests, skills, and favorite subjects are required.' }, { status: 400 });
    }

    // Call Career Agent
    const careerPlan = await runCareerAgent({
      interests,
      skills,
      favoriteSubjects,
      preferredWorkStyle: preferredWorkStyle || 'Hybrid',
      targetIncome: targetIncome || 'Competitive'
    });

    // Save or update CareerProfile in DB
    const careerProfile = await prisma.careerProfile.upsert({
      where: { studentId },
      update: {
        interests,
        skills,
        suggestedCareers: JSON.stringify(careerPlan.suggestedCareers),
        roadmap: JSON.stringify(careerPlan.roadmap),
      },
      create: {
        studentId,
        interests,
        skills,
        suggestedCareers: JSON.stringify(careerPlan.suggestedCareers),
        roadmap: JSON.stringify(careerPlan.roadmap),
      }
    });

    return NextResponse.json({
      success: true,
      careerProfile: {
        ...careerProfile,
        suggestedCareers: careerPlan.suggestedCareers,
        roadmap: careerPlan.roadmap,
        skills: careerPlan.skills,
        exams: careerPlan.exams,
        disclaimer: careerPlan.disclaimer
      }
    });
  } catch (error: any) {
    console.error('Career Roadmap API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
