// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendOTPEmail } from '@/lib/email';
import { generateOTP } from '@/lib/auth';
import { z } from 'zod';

const sendLoginOTPSchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = sendLoginOTPSchema.parse(body);

    // Find user
    const user = await db.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Generate OTP
    const otp = await generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Create OTP token
    await db.oTPToken.create({
      data: {
        userId: user.id,
        token: otp,
        type: 'LOGIN',
        expiresAt
      }
    });

    // Send login OTP email
    await sendOTPEmail(email, otp, 'login');

    return NextResponse.json({
      message: 'Login OTP sent to your email. Please check your inbox.'
    });
  } catch (error) {
    console.error('Send login OTP error:', error);
    return NextResponse.json(
      { error: 'Failed to send login OTP' },
      { status: 500 }
    );
  }
}
