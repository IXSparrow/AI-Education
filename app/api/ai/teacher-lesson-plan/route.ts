import { NextResponse } from 'next/server';
import { runTeacherAgent } from '@/lib/ai/teacher-agent';

export async function POST(req: Request) {
  try {
    const { subject, topic, requestType } = await req.json();

    if (!subject || !topic || !requestType) {
      return NextResponse.json({ error: 'subject, topic, and requestType are required.' }, { status: 400 });
    }

    if (!['lesson plan', 'question paper', 'weak topic report'].includes(requestType)) {
      return NextResponse.json({ error: 'Invalid requestType.' }, { status: 400 });
    }

    const result = await runTeacherAgent({
      subject,
      topic,
      requestType: requestType as any
    });

    return NextResponse.json({
      success: true,
      result
    });
  } catch (error: any) {
    console.error('Teacher Assistant API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
