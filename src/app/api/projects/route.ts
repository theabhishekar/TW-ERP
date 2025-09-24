import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body || !body.userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const projectNumber = `TW/PD/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    const project = await db.project.create({
      data: {
        projectNumber,
        userId: body.userId,
        title: body.projectName || body.projectTitle || 'Untitled Project',
        description: body.briefOverview || body.description || '',
        status: body.status || 'SUBMITTED',
        serviceType: body.serviceType || 'PRODUCT_DEVELOPMENT',
        formData: body
      }
    });

    return NextResponse.json(project, { status: 201 });
  } catch (err: any) {
    console.error('API /api/projects failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
