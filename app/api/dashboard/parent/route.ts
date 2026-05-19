import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    let parentProfileId: string;

    if (!user) {
      // Fallback for demo testing
      const testParent = await prisma.user.findFirst({
        where: { role: 'PARENT' },
        include: { parentProfile: true }
      });
      if (testParent) {
        parentProfileId = testParent.parentProfile?.id || '';
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      parentProfileId = user.parentProfile?.id || '';
    }

    if (!parentProfileId) {
      return NextResponse.json({ error: 'Parent profile not found.' }, { status: 404 });
    }

    // Get linked students
    const students = await prisma.studentProfile.findMany({
      where: { parentId: parentProfileId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    });

    if (students.length === 0) {
      return NextResponse.json({
        success: true,
        students: [],
        message: 'No students linked to this parent account.'
      });
    }

    // Get data for the first linked student (for single-student UI view)
    const activeStudent = students[0];
    const studentId = activeStudent.user.id;

    // Get progress logs
    const progress = await prisma.progress.findMany({
      where: { studentId },
      include: {
        subject: true,
        chapter: true
      }
    });

    // Get recent quiz attempts
    const attempts = await prisma.quizAttempt.findMany({
      where: { studentId },
      include: {
        quiz: {
          include: {
            subject: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    // Get reports generated for this student
    const reports = await prisma.parentReport.findMany({
      where: { studentId },
      orderBy: { generatedAt: 'desc' }
    });

    // Calculate aggregated study time (e.g. 7.5 hours simulated)
    const studyHoursThisWeek = 7.5;

    return NextResponse.json({
      success: true,
      students: students.map(s => ({
        id: s.user.id,
        name: s.user.name,
        avatar: s.user.avatar,
        grade: s.grade,
        targetExam: s.targetExam
      })),
      activeStudent: {
        id: activeStudent.user.id,
        name: activeStudent.user.name,
        avatar: activeStudent.user.avatar,
        grade: activeStudent.grade,
        board: activeStudent.board,
        targetExam: activeStudent.targetExam,
        learningStyle: activeStudent.learningStyle,
        weakSubjects: activeStudent.weakSubjects,
        strongSubjects: activeStudent.strongSubjects,
        goals: activeStudent.goals
      },
      progress,
      recentAttempts: attempts.map(a => ({
        id: a.id,
        quizTitle: a.quiz.title,
        subject: a.quiz.subject.name,
        score: a.score,
        accuracy: a.accuracy,
        timeTaken: a.timeTaken,
        date: a.createdAt
      })),
      reports,
      studyHoursThisWeek
    });
  } catch (error: any) {
    console.error('Parent Dashboard API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
