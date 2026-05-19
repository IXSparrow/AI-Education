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

    const notes = await prisma.note.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({
      success: true,
      notes
    });
  } catch (error: any) {
    console.error('Fetch Notes API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
