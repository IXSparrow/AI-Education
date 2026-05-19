import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { runAssessmentAgent } from '@/lib/ai/assessment-agent';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    
    // Auth check is optional for the demo
    const { subjectId, chapterId, difficulty } = await req.json();

    if (!subjectId || !chapterId || !difficulty) {
      return NextResponse.json({ error: 'subjectId, chapterId, and difficulty are required.' }, { status: 400 });
    }

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    const chapter = await prisma.chapter.findUnique({ where: { id: chapterId } });

    if (!subject || !chapter) {
      return NextResponse.json({ error: 'Invalid subjectId or chapterId.' }, { status: 404 });
    }

    // Call Assessment Agent to generate questions
    const generatedQuestions = await runAssessmentAgent({
      subject: subject.name,
      chapter: chapter.title,
      difficulty,
      studentWeakness: user?.studentProfile?.weakSubjects || ''
    });

    // Save quiz and questions in the database
    const quiz = await prisma.quiz.create({
      data: {
        subjectId: subject.id,
        chapterId: chapter.id,
        title: `${chapter.title} - ${difficulty} Practice Test`,
        difficulty,
        questions: {
          create: generatedQuestions.map(q => ({
            question: q.question,
            options: JSON.stringify(q.options),
            answer: q.answer,
            explanation: q.explanation
          }))
        }
      },
      include: {
        questions: true
      }
    });

    // Parse options back to array before sending response
    const formattedQuestions = quiz.questions.map(q => ({
      ...q,
      options: JSON.parse(q.options)
    }));

    return NextResponse.json({
      success: true,
      quiz: {
        ...quiz,
        questions: formattedQuestions
      }
    });
  } catch (error: any) {
    console.error('Generate Quiz API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
