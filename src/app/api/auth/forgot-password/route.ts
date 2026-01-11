// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendOTPEmail } from '@/lib/email';
import { generateOTP } from '@/lib/auth';
import { z } from 'zod';

const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    // Find user
    const user = await db.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Don't reveal if email exists or not for security
      return NextResponse.json({
        message:
          'If an account with that email exists, we have sent a password reset link.'
      });
    }

    // Generate OTP for password reset
    const otp = await generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Create OTP token for password reset
    await db.oTPToken.create({
      data: {
        userId: user.id,
        token: otp,
        type: 'PASSWORD_RESET',
        expiresAt
      }
    });

    // Send password reset OTP email
    await sendOTPEmail(email, otp, 'reset');

    return NextResponse.json({
      message:
        'If an account with that email exists, we have sent a password reset link.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Failed to process password reset request' },
      { status: 500 }
    );
  }
}
