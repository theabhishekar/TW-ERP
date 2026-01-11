// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();

    // Validate required fields
    if (!body.date || !body.department) {
      return NextResponse.json(
        { error: 'Date and department are required' },
        { status: 400 }
      );
    }

    // Parse the date to start of day to ensure consistency
    const standupDate = new Date(body.date);
    standupDate.setHours(0, 0, 0, 0);

    // Validate employee identifier
    if (!body.employeeIdentifier) {
      return NextResponse.json(
        { error: 'Employee identifier is required' },
        { status: 400 }
      );
    }

    // Use upsert to either create or update the standup for the given date and employee
    const dailyStandup = await db.dailyStandup.upsert({
      where: {
        date_employeeIdentifier: {
          date: standupDate,
          employeeIdentifier: body.employeeIdentifier
        }
      },
      update: {
        department: body.department,
        employeeName: body.employeeName || null,
        toDo: body.toDo || null,
        active: body.active || null,
        blocker: body.blocker || null,
        done: body.done || null
      },
      create: {
        date: standupDate,
        department: body.department,
        userId: user.id, // Always use authenticated user's ID for foreign key
        employeeIdentifier: body.employeeIdentifier,
        employeeName: body.employeeName || null,
        toDo: body.toDo || null,
        active: body.active || null,
        blocker: body.blocker || null,
        done: body.done || null
      }
    });

    return NextResponse.json(dailyStandup, { status: 200 });
  } catch (err: any) {
    console.error('API /api/daily-standup POST failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    // Ensure user is authenticated
    const user = await requireActiveUser();

    const { searchParams } = new URL(req.url);
    const employeeIdentifier = searchParams.get('employeeIdentifier');
    const date = searchParams.get('date');
    const department = searchParams.get('department');

    // Build where clause dynamically
    const where: any = {};

    if (employeeIdentifier) {
      where.employeeIdentifier = employeeIdentifier;
    }

    if (date) {
      const standupDate = new Date(date);
      standupDate.setHours(0, 0, 0, 0);
      where.date = standupDate;
    }

    if (department) {
      where.department = department;
    }

    // Get standups based on filters
    const standups = await db.dailyStandup.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    return NextResponse.json(standups, { status: 200 });
  } catch (err: any) {
    console.error('API /api/daily-standup GET failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}
