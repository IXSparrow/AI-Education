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

    const { quizId, answers, timeTaken } = await req.json(); // answers is { [questionId]: selectedOption }

    if (!quizId || !answers) {
      return NextResponse.json({ error: 'quizId and answers are required.' }, { status: 400 });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true }
    });

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found.' }, { status: 404 });
    }

    let correctCount = 0;
    const questionsCount = quiz.questions.length;
    const results = quiz.questions.map(q => {
      const selected = answers[q.id];
      const isCorrect = selected === q.answer;
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        question: q.question,
        selectedOption: selected || 'No answer',
        correctOption: q.answer,
        isCorrect,
        explanation: q.explanation
      };
    });

    const score = questionsCount > 0 ? (correctCount / questionsCount) * 100 : 0;
    const accuracy = score; // Out of 100

    // Save QuizAttempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        studentId,
        score,
        accuracy,
        timeTaken: timeTaken || 0
      }
    });

    // Dynamically update Progress for student
    const currentProgress = await prisma.progress.findFirst({
      where: {
        studentId,
        subjectId: quiz.subjectId,
        chapterId: quiz.chapterId
      }
    });

    if (currentProgress) {
      // Calculate new mastery based on weighted average
      const newMastery = Math.min(100, Math.max(0, (currentProgress.masteryScore * 0.6) + (score * 0.4)));
      const newWeakness = 100 - newMastery;

      await prisma.progress.update({
        where: { id: currentProgress.id },
        data: {
          masteryScore: newMastery,
          weaknessScore: newWeakness,
          lastStudied: new Date()
        }
      });
    } else {
      // Create new progress record
      await prisma.progress.create({
        data: {
          studentId,
          subjectId: quiz.subjectId,
          chapterId: quiz.chapterId,
          masteryScore: score,
          weaknessScore: 100 - score,
          lastStudied: new Date()
        }
      });
    }

    return NextResponse.json({
      success: true,
      attempt,
      results,
      summary: {
        totalQuestions: questionsCount,
        correctAnswers: correctCount,
        score,
        accuracy
      }
    });
  } catch (error: any) {
    console.error('Quiz submit API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
