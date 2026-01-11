// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp, password } = resetPasswordSchema.parse(body);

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

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Update user password
    await db.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    // Mark OTP token as used
    await db.oTPToken.update({
      where: { id: otpToken.id },
      data: { isUsed: true }
    });

    // Delete all other password reset tokens for this user
    await db.oTPToken.updateMany({
      where: {
        userId: user.id,
        type: 'PASSWORD_RESET',
        isUsed: false
      },
      data: { isUsed: true }
    });

    return NextResponse.json({
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Failed to reset password' },
      { status: 500 }
    );
  }
}
