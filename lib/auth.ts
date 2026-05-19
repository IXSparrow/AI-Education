import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'super-secret-next-auth-key-1234567890-aiedu';

export interface UserSessionPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export function signToken(payload: UserSessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserSessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserSessionPayload;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(req?: NextRequest) {
  let token: string | undefined;

  try {
    if (req) {
      token = req.cookies.get('session')?.value;
    } else {
      const { cookies } = await import('next/headers');
      token = cookies().get('session')?.value;
    }
  } catch (e) {
    // Catch next/headers cookies() errors when run in non-request contexts
    return null;
  }

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    include: {
      studentProfile: {
        include: {
          parent: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true,
                }
              }
            }
          }
        }
      },
      parentProfile: {
        include: {
          students: {
            include: {
              user: {
                select: {
                  name: true,
                  avatar: true,
                }
              }
            }
          }
        }
      },
      teacherProfile: true,
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    studentProfile: user.studentProfile,
    parentProfile: user.parentProfile,
    teacherProfile: user.teacherProfile,
  };
}
