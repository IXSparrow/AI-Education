import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { runTutorAgent } from '@/lib/ai/tutor-agent';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    let studentId: string;
    let studentProfile: any = null;

    if (!user) {
      // Fallback for demo testing
      const testStudent = await prisma.user.findFirst({
        where: { role: 'STUDENT' },
        include: { studentProfile: true }
      });
      if (testStudent) {
        studentId = testStudent.id;
        studentProfile = testStudent.studentProfile;
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      studentId = user.id;
      studentProfile = user.studentProfile;
    }

    const { subject, grade, question, explanationMode, conversationId } = await req.json();

    if (!question || !subject || !grade) {
      return NextResponse.json({ error: 'Question, subject, and grade are required.' }, { status: 400 });
    }

    // Retrieve or create conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: 'asc' } } }
      });
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          studentId,
          agentType: 'TUTOR',
          title: question.length > 30 ? question.substring(0, 30) + '...' : question,
        },
        include: { messages: true }
      });
    }

    // Extract history
    const history = conversation.messages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Generate response from AI Tutor Agent
    const explanation = await runTutorAgent({
      studentProfile,
      subject,
      grade,
      question,
      explanationMode: explanationMode || 'simple',
      history
    });

    // Save student message and AI response to DB
    await prisma.$transaction([
      prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: 'user',
          content: question
        }
      }),
      prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: 'assistant',
          content: explanation
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      explanation,
      conversationId: conversation.id
    });
  } catch (error: any) {
    console.error('Tutor API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
