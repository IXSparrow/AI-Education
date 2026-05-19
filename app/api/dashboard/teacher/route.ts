import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    let teacherProfile: any = null;

    if (!user) {
      // Fallback for demo testing
      const testTeacher = await prisma.user.findFirst({
        where: { role: 'TEACHER' },
        include: { teacherProfile: true }
      });
      if (testTeacher) {
        teacherProfile = testTeacher.teacherProfile;
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      teacherProfile = user.teacherProfile;
    }

    // Get subjects taught by teacher
    const subjectsList = teacherProfile?.subjects 
      ? teacherProfile.subjects.split(',').map((s: string) => s.trim())
      : ['Physics', 'Mathematics'];

    // Get all students and profiles in the system to simulate "class"
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: {
        studentProfile: true,
        quizAttempts: {
          orderBy: { createdAt: 'desc' }
        },
        progress: {
          include: {
            subject: true,
            chapter: true
          }
        }
      }
    });

    // Calculate class average score
    let totalScore = 0;
    let totalAttemptsCount = 0;
    students.forEach(student => {
      student.quizAttempts.forEach(attempt => {
        totalScore += attempt.score;
        totalAttemptsCount++;
      });
    });
    const classAverage = totalAttemptsCount > 0 ? Math.round(totalScore / totalAttemptsCount) : 82;

    // Compile student performance details
    const studentPerformance = students.map(s => {
      const studentAvgScore = s.quizAttempts.length > 0 
        ? Math.round(s.quizAttempts.reduce((acc, attempt) => acc + attempt.score, 0) / s.quizAttempts.length)
        : 75;
      
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        avatar: s.avatar,
        grade: s.studentProfile?.grade || 'Grade 12',
        averageScore: studentAvgScore,
        quizzesCompleted: s.quizAttempts.length,
        weakSubject: s.studentProfile?.weakSubjects || 'None'
      };
    });

    // Identify weak chapters
    const progressList: any[] = [];
    students.forEach(s => progressList.push(...s.progress));

    const chapterWeaknesses: { [chapterId: string]: { title: string; subject: string; sumWeakness: number; count: number } } = {};
    progressList.forEach(p => {
      if (!chapterWeaknesses[p.chapterId]) {
        chapterWeaknesses[p.chapterId] = {
          title: p.chapter.title,
          subject: p.subject.name,
          sumWeakness: 0,
          count: 0
        };
      }
      chapterWeaknesses[p.chapterId].sumWeakness += p.weaknessScore;
      chapterWeaknesses[p.chapterId].count++;
    });

    const weakChapters = Object.keys(chapterWeaknesses).map(key => {
      const item = chapterWeaknesses[key];
      return {
        chapterId: key,
        title: item.title,
        subject: item.subject,
        averageWeakness: Math.round(item.sumWeakness / item.count)
      };
    }).sort((a, b) => b.averageWeakness - a.averageWeakness).slice(0, 3);

    // Get subjects for question/lesson selectors
    const dbSubjects = await prisma.subject.findMany({
      include: {
        chapters: true
      }
    });

    return NextResponse.json({
      success: true,
      classStats: {
        totalStudents: students.length,
        classAverage,
        activeLessons: 4,
        weakChaptersCount: weakChapters.length
      },
      subjects: dbSubjects.map(s => ({
        id: s.id,
        name: s.name,
        chapters: s.chapters.map(c => ({ id: c.id, title: c.title }))
      })),
      studentPerformance,
      weakChapters
    });
  } catch (error: any) {
    console.error('Teacher Dashboard API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
