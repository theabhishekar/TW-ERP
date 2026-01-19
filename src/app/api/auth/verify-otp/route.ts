// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const verifyOTPSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = verifyOTPSchema.parse(body);

    // Find user
    const user = await db.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or verification code' },
        { status: 400 }
      );
    }

    // Find valid OTP token for password reset
    const otpToken = await db.oTPToken.findFirst({
      where: {
        userId: user.id,
        token: otp,
        type: 'PASSWORD_RESET',
        expiresAt: {
          gt: new Date()
        },
        isUsed: false
      }
    });

    if (!otpToken) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    // Don't mark as used yet - that happens during password reset
    // Just verify the OTP is valid
    return NextResponse.json({
      message: 'OTP verified successfully',
      valid: true
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: 'Failed to verify OTP' },
      { status: 500 }
    );
  }
}
