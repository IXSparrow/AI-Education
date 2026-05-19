import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    const { title, dailyTasks, startDate, endDate } = await req.json();

    if (!title || !dailyTasks) {
      return NextResponse.json({ error: 'Title and dailyTasks are required.' }, { status: 400 });
    }

    // Set any active plans to 'completed' or 'pending'
    await prisma.studyPlan.updateMany({
      where: { studentId, status: 'active' },
      data: { status: 'completed' }
    });

    const studyPlan = await prisma.studyPlan.create({
      data: {
        studentId,
        title,
        dailyTasks: typeof dailyTasks === 'string' ? dailyTasks : JSON.stringify(dailyTasks),
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'active'
      }
    });

    return NextResponse.json({
      success: true,
      studyPlan: {
        ...studyPlan,
        dailyTasks: typeof studyPlan.dailyTasks === 'string' ? JSON.parse(studyPlan.dailyTasks) : studyPlan.dailyTasks
      }
    });
  } catch (error: any) {
    console.error('Create Study Plan API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
