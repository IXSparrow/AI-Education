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

    const { plan } = await req.json();

    if (!plan) {
      return NextResponse.json({ error: 'Plan is required.' }, { status: 400 });
    }

    // Upsert the subscription record for this student
    const activeSub = await prisma.subscription.findFirst({
      where: { userId: studentId }
    });

    let subscription;
    if (activeSub) {
      subscription = await prisma.subscription.update({
        where: { id: activeSub.id },
        data: {
          plan,
          status: 'active',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });
    } else {
      subscription = await prisma.subscription.create({
        data: {
          userId: studentId,
          plan,
          status: 'active',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });
    }

    return NextResponse.json({
      success: true,
      subscription
    });
  } catch (error: any) {
    console.error('Subscription Update API error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
