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
    let clientId;
    try {
      clientId = await generateClientId();
    } catch (clientIdError) {
      console.error('Client ID generation failed:', clientIdError);
      return NextResponse.json(
        { error: 'Failed to generate client ID' },
        { status: 500 }
      );
    }

    // Create the new user
    const newUser = await db.user.create({
      data: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        email: validatedData.email,
        password: hashedPassword,
        role: validatedData.role,
        clientId,
        isVerified: true // Admin-created users are automatically verified
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      message: 'User created successfully',
      user: newUser
    });
  } catch (error: any) {
    console.error('Create user error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error message:', error.message);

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

    // Handle Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to create user',
        details:
          process.env.NODE_ENV === 'development' ? error.message : undefined
      },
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
