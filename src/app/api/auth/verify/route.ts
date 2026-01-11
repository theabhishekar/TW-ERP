// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { z } from 'zod';

const verifySchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = verifySchema.parse(body);

    // Find user
    const user = await db.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find valid OTP
    const otpToken = await db.oTPToken.findFirst({
      where: {
        userId: user.id,
        token: otp,
        type: 'EMAIL_VERIFICATION',
        isUsed: false,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!otpToken) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Mark OTP as used and verify user
    await db.$transaction([
      db.oTPToken.update({
        where: { id: otpToken.id },
        data: { isUsed: true }
      }),
      db.user.update({
        where: { id: user.id },
        data: { isVerified: true }
      })
    ]);

    // Create session
    const sessionToken = await createSession(user.id);

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7 days
    });

    return NextResponse.json({
      message: 'Email verified successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isVerified: true
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify email' },
      { status: 500 }
    );
  }
}
