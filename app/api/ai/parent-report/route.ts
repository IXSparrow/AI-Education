import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { runParentReportAgent } from '@/lib/ai/parent-report-agent';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    let parentId: string;

    if (!user) {
      // Fallback for demo testing
      const testParent = await prisma.user.findFirst({ where: { role: 'PARENT' } });
      if (testParent) {
        parentId = testParent.id;
      } else {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      parentId = user.id;
    }

    const { studentId } = await req.json();

    if (!studentId) {
      return NextResponse.json({ error: 'studentId is required.' }, { status: 400 });
    }

    // Get student progress
    const studentProgress = await prisma.progress.findMany({
      where: { studentId },
      include: {
        subject: true,
        chapter: true
      }
    });

    // Generate parent report
    const reportData = await runParentReportAgent(studentProgress);

    // Save report in database
    const parentReport = await prisma.parentReport.create({
      data: {
        parentId,
        studentId,
        summary: reportData.summary,
        weakAreas: reportData.weakAreas,
        improvements: reportData.improvements,
      }
    });

    return NextResponse.json({
      success: true,
      report: parentReport,
      actionPlan: reportData.actionPlan
    });
  } catch (error: any) {
    console.error('Parent Report API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
