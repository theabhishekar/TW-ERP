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
    if (!body.eventName || !body.date || !body.time) {
      return NextResponse.json(
        { error: 'Event name, date, and time are required' },
        { status: 400 }
      );
    }

    // Create event
    const event = await db.event.create({
      data: {
        eventName: body.eventName,
        facilitySpace: body.facilitySpace || null,
        facilityItems: body.facilityItems || null,
        testing: body.testing || null,
        numberOfAttendees: body.numberOfAttendees || null,
        date: new Date(body.date),
        time: body.time,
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
