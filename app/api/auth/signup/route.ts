import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { name, email, password, role, onboardingData } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Name, email, password and role are required.' },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and profile in a transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role,
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        },
      });

      // Create profile depending on role
      if (role === 'STUDENT') {
        await tx.studentProfile.create({
          data: {
            userId: newUser.id,
            grade: onboardingData?.grade || 'Grade 12',
            board: onboardingData?.board || 'CBSE',
            targetExam: onboardingData?.targetExam || 'SAT / JEE',
            learningStyle: onboardingData?.learningStyle || 'Visual',
            weakSubjects: onboardingData?.weakSubjects || '',
            strongSubjects: onboardingData?.strongSubjects || '',
            goals: onboardingData?.goals || '',
          },
        });

        // Set up Free subscription automatically
        await tx.subscription.create({
          data: {
            userId: newUser.id,
            plan: 'Free',
            status: 'active',
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        });
      } else if (role === 'PARENT') {
        await tx.parentProfile.create({
          data: {
            userId: newUser.id,
          },
        });
      } else if (role === 'TEACHER') {
        await tx.teacherProfile.create({
          data: {
            userId: newUser.id,
            subjects: onboardingData?.subjects || '',
          },
        });
      }

      return newUser;
    });

    // Create session token
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });

    response.cookies.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during signup.' },
      { status: 500 }
    );
  }
}
