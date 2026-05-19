import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    let studentId: string;
    let profile: any = null;

    if (!user) {
      // Fallback for demo testing
      const testStudent = await prisma.user.findFirst({
        where: { role: 'STUDENT' },
        include: { studentProfile: true }
      });
      if (testStudent) {
        studentId = testStudent.id;
        profile = testStudent.studentProfile;
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      studentId = user.id;
      profile = user.studentProfile;
    }

    // 1. Get study plan
    const studyPlan = await prisma.studyPlan.findFirst({
      where: { studentId, status: 'active' },
      orderBy: { startDate: 'desc' }
    });

    let dailyTasks = [];
    if (studyPlan?.dailyTasks) {
      try {
        dailyTasks = JSON.parse(studyPlan.dailyTasks);
      } catch (e) {
        dailyTasks = [];
      }
    }

    // 2. Get progress analytics
    const progress = await prisma.progress.findMany({
      where: { studentId },
      include: {
        subject: true,
        chapter: {
          include: {
            lessons: true
          }
        }
      }
    });

    // 3. Get quiz attempts
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { studentId },
      include: {
        quiz: {
          include: {
            subject: true,
            chapter: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // 4. Get available subjects, chapters, and lessons
    const subjects = await prisma.subject.findMany({
      include: {
        chapters: {
          include: {
            lessons: true
          }
        }
      }
    });

    // Calculate Streak & XP
    // XP is based on quiz attempts (e.g. 150 XP per quiz + score * 2)
    const totalXP = quizAttempts.reduce((acc, attempt) => acc + 150 + Math.round(attempt.score * 2), 500);
    const streak = quizAttempts.length > 0 ? 4 : 1; // Simulated active streak

    // Get weak and strong subjects from profile or progress
    const weakSubjectsList = profile?.weakSubjects ? profile.weakSubjects.split(',').map((s: string) => s.trim()) : ['Physics'];
    const strongSubjectsList = profile?.strongSubjects ? profile.strongSubjects.split(',').map((s: string) => s.trim()) : ['Mathematics', 'Chemistry'];

    // Get recommended lessons: find a lesson in a chapter with low mastery
    let recommendedLessons: any[] = [];
    const lowMasteryProgress = progress.find(p => p.masteryScore < 75);
    
    if (lowMasteryProgress && lowMasteryProgress.chapter.lessons.length > 0) {
      recommendedLessons = lowMasteryProgress.chapter.lessons.map(l => ({
        ...l,
        chapterTitle: lowMasteryProgress.chapter.title,
        subjectName: lowMasteryProgress.subject.name
      }));
    } else {
      // Fallback: take first 2 lessons from the database
      const lessons = await prisma.lesson.findMany({
        take: 2,
        include: {
          chapter: {
            include: {
              subject: true
            }
          }
        }
      });
      recommendedLessons = lessons.map(l => ({
        id: l.id,
        title: l.title,
        difficulty: l.difficulty,
        estimatedTime: l.estimatedTime,
        chapterTitle: l.chapter.title,
        subjectName: l.chapter.subject.name
      }));
    }

    // Get upcoming quizzes: quizzes that haven't been attempted or just available quizzes
    const quizzes = await prisma.quiz.findMany({
      take: 3,
      include: {
        subject: true,
        chapter: true
      }
    });

    return NextResponse.json({
      success: true,
      stats: {
        streak,
        xp: totalXP,
        completedLessons: quizAttempts.length * 2, // approximation for demo
        studyTimeThisWeek: 420 // in minutes (7 hours)
      },
      todayPlan: studyPlan ? {
        id: studyPlan.id,
        title: studyPlan.title,
        tasks: dailyTasks
      } : null,
      progress,
      quizAttempts,
      weakSubjects: weakSubjectsList,
      strongSubjects: strongSubjectsList,
      recommendedLessons,
      upcomingQuizzes: quizzes.map(q => ({
        id: q.id,
        title: q.title,
        subject: q.subject.name,
        chapter: q.chapter.title,
        difficulty: q.difficulty
      }))
    });
  } catch (error: any) {
    console.error('Student Dashboard API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
