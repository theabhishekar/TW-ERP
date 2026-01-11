// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';
import {
  generateProjectNumber,
  getCurrentFiscalYear
} from '@/lib/utils/order-number';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();

    // Get or create fiscal year and increment project sequence
    const fiscalYear = getCurrentFiscalYear();
    const fiscalYearRecord = await db.fiscalYear.upsert({
      where: { year: fiscalYear },
      update: {
        currentProjSeq: { increment: 1 }
      },
      create: {
        year: fiscalYear,
        startDate: new Date(`20${fiscalYear.split('-')[0]}-04-01`),
        endDate: new Date(`20${fiscalYear.split('-')[1]}-03-31`),
        currentProjSeq: 1
      }
    });

    const projectNumber = generateProjectNumber(
      fiscalYearRecord.currentProjSeq
    );

    // Create project and initial status transition in a transaction
    const [project] = await db.$transaction([
      db.project.create({
        data: {
          projectNumber,
          userId: user.id, // Use authenticated user's ID
          title: body.projectName || body.projectTitle || 'Untitled Project',
          description: body.briefOverview || body.description || '',
          status: body.status || 'RFQ_SUBMITTED',
          serviceType: body.serviceType || 'PRODUCT_DEVELOPMENT',
          formData: body
        }
      })
    ]);

    // Create initial status transition record
    await db.statusTransition.create({
      data: {
        projectId: project.id,
        fromStatus: null,
        toStatus: project.status,
        changedById: user.id,
        notes: 'Project created'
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
