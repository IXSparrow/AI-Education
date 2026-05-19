import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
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

    const progress = await prisma.progress.findMany({
      where: { studentId },
      include: {
        subject: true,
        chapter: true
      },
      orderBy: { lastStudied: 'desc' }
    });

    const attempts = await prisma.quizAttempt.findMany({
      where: { studentId },
      include: {
        quiz: {
          include: {
            subject: true,
            chapter: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    return NextResponse.json({
      success: true,
      progress,
      recentAttempts: attempts
    });
  } catch (error: any) {
    console.error('Get Progress API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
