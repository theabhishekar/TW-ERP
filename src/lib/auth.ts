import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key'
);
const SESSION_COOKIE = 'session';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function generateOTP(): Promise<string> {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createSession(userId: string): Promise<string> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(JWT_SECRET);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await db.session.create({
    data: {
      userId,
      token,
      expiresAt
    }
  });

  return token;
}

export async function verifySession(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    const session = await db.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    return { userId: session.userId };
  } catch {
    return null;
  }
}

export async function verifyJWTOnly(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return { userId: payload.userId as string };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE)?.value;

  if (!sessionToken) {
    return null;
  }

  const session = await verifySession(sessionToken);
  if (!session) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      crmIntake: true,
      projects: true,
      orders: true,
      _count: {
        select: {
          projects: true,
          orders: true
        }
      }
    }
  });

  return user;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export async function requireRole(role: UserRole) {
  const user = await requireAuth();
  if (user.role !== role) {
    throw new Error(`Access denied. Required role: ${role}`);
  }
  return user;
}

export async function requireAdminRole() {
  const user = await requireAuth();
  if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
    throw new Error('Access denied. Admin or Manager role required');
  }
  return user;
}

export async function requireInternalRole() {
  const user = await requireAuth();
  if (
    user.role !== 'ADMIN' &&
    user.role !== 'MANAGER' &&
    user.role !== 'INTERNAL_USER'
  ) {
    throw new Error(
      'Access denied. Admin, Manager, or Internal User role required'
    );
  }
  return user;
}

export function hasRole(
  userRole: UserRole,
  requiredRole: UserRole | UserRole[]
): boolean {
  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole);
  }
  return userRole === requiredRole;
}

export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'ADMIN' || userRole === 'MANAGER';
}

export function isInternal(userRole: UserRole): boolean {
  return (
    userRole === 'ADMIN' ||
    userRole === 'MANAGER' ||
    userRole === 'INTERNAL_USER'
  );
}

export function isClient(userRole: UserRole): boolean {
  return userRole === 'CLIENT';
}

export async function deleteSession(token: string): Promise<void> {
  await db.session.deleteMany({
    where: { token }
  });
}

export async function requireActiveUser() {
  const user = await requireAuth();

  console.log('requireActiveUser - User details:', {
    id: user.id,
    email: user.email,
    role: user.role,
    isDisabled: user.isDisabled
  });

  if (user.isDisabled) {
    console.log('requireActiveUser - User is disabled, throwing error');
    throw new Error(
      'Account disabled. Your account has been disabled by an administrator. Please contact support for assistance.'
    );
  }

  console.log('requireActiveUser - User is active, proceeding');
  return user;
}

export async function cleanupExpiredSessions(): Promise<void> {
  await db.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });
}
