import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { runNotesAgent } from '@/lib/ai/notes-agent';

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

    const { content, title, sourceType, fileUrl } = await req.json();

    if (!content || !title) {
      return NextResponse.json({ error: 'Content and title are required.' }, { status: 400 });
    }

    // Call Notes Agent to structure notes
    const structuredNotes = await runNotesAgent(content);

    // Save notes to database
    // We combine the summary, flashcards, and important questions in the note content as standard format
    const compiledContent = JSON.stringify({
      rawContent: content,
      summary: structuredNotes.summary,
      notes: structuredNotes.notes,
      flashcards: structuredNotes.flashcards,
      importantQuestions: structuredNotes.importantQuestions
    });

    const note = await prisma.note.create({
      data: {
        studentId,
        title,
        content: compiledContent,
        sourceType: sourceType || 'text',
        fileUrl: fileUrl || null
      }
    });

    return NextResponse.json({
      success: true,
      note,
      structuredData: structuredNotes
    });
  } catch (error: any) {
    console.error('Generate Notes API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
