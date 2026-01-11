// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';
import { generateClientId } from '@/lib/utils/client-id';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createUserSchema } from '@/lib/validations/user';

export async function POST(request: Request) {
  try {
    // Check if user is admin
    await requireAdminRole();

    const body = await request.json();

    // Validate input
    const validatedData = createUserSchema.parse(body);

    // Check if user with this email already exists
    const existingUser = await db.user.findUnique({
      where: { email: validatedData.email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Generate client ID
    const clientId = await generateClientId();

    // Create the new user
    const newUser = await db.user.create({
      data: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        email: validatedData.email,
        password: hashedPassword,
        role: validatedData.role,
        clientId,
        department: validatedData.department || null,
        isVerified: true // Admin-created users are automatically verified
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        department: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      message: 'User created successfully',
      user: newUser
    });
  } catch (error: any) {
    console.error('Create user error:', error);

    // Handle validation errors
    if (error instanceof z.ZodError) {
      // Zod exposes validation issues on the `issues` property
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.issues
        },
        { status: 400 }
      );
    }

    // Handle authorization errors
    if (
      error.message.includes('Admin') ||
      error.message.includes('Unauthorized')
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Check if user is admin
    await requireAdminRole();

    const users = await db.user.findMany({
      select: {
        id: true,
        clientId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isVerified: true,
        status: true,
        createdAt: true,
        crmIntake: true,
        _count: {
          select: {
            projects: true,
            orders: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error('Get users error:', error);

    if (
      error.message.includes('Admin') ||
      error.message.includes('Unauthorized')
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({ error: 'Failed to get users' }, { status: 500 });
  }
}
