// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendOTPEmail } from '@/lib/email';
import { generateOTP } from '@/lib/auth';
import { generateClientId } from '@/lib/utils/client-id';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const signupSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, firstName, lastName, password } = signupSchema.parse(body);

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate client ID
    const clientId = await generateClientId();

    // Create user
    const user = await db.user.create({
      data: {
        email,
        firstName,
        lastName,
        password: hashedPassword,
        role: 'CLIENT',
        clientId
      }
    });

    // Skip email verification in development mode
    if (process.env.SKIP_EMAIL_VERIFICATION === 'true') {
      // Auto-verify user in development
      await db.user.update({
        where: { id: user.id },
        data: { isVerified: true }
      });

      return NextResponse.json({
        message: 'User created successfully and auto-verified for development.',
        userId: user.id
      });
    }

    // Generate OTP for production
    const otp = await generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    await db.oTPToken.create({
      data: {
        userId: user.id,
        token: otp,
        type: 'EMAIL_VERIFICATION',
        expiresAt
      }
    });

    // Send verification email
    await sendOTPEmail(email, otp, 'verification');

    return NextResponse.json({
      message:
        'User created successfully. Please check your email for verification OTP.',
      userId: user.id
    });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
