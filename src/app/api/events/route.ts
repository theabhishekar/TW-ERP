import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();

    // Validate required fields
    if (!body.eventName || !body.date || !body.time) {
      return NextResponse.json(
        { error: 'Event name, date, and time are required' },
        { status: 400 }
      );
    }

    // Validate registration limit if limitRegistration is true
    if (body.limitRegistration && !body.registrationLimit) {
      return NextResponse.json(
        { error: 'Registration limit is required when limiting registrations' },
        { status: 400 }
      );
    }

    // Create event
    const event = await db.event.create({
      data: {
        eventName: body.eventName,
        testing: body.testing || null,
        date: new Date(body.date),
        time: body.time,
        template: body.template || null,
        tags: body.tags || [],
        limitRegistration: body.limitRegistration || false,
        registrationLimit: body.limitRegistration
          ? body.registrationLimit
          : null,
        badgeDimension: body.badgeDimension || null,
        badgeBackgroundUrl: body.badgeBackground || null,
        userId: user.id
      }
    });

    return NextResponse.json(event, { status: 201 });
  } catch (err: any) {
    console.error('API /api/events failed:', err);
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

    // Get all events for the current user
    const events = await db.event.findMany({
      where: {
        userId: user.id
      },
      orderBy: {
        date: 'desc'
      }
    });

    return NextResponse.json(events, { status: 200 });
  } catch (err: any) {
    console.error('API /api/events GET failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}
