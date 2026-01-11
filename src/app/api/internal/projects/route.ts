// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// Function to generate project number
async function generateProjectNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const fiscalYear =
    currentYear >= 2025
      ? `${(currentYear % 100).toString().padStart(2, '0')}-${((currentYear + 1) % 100).toString().padStart(2, '0')}`
      : '25-26';

  // Get or create fiscal year record
  let fiscal = await db.fiscalYear.findUnique({ where: { year: fiscalYear } });
  if (!fiscal) {
    const startDate = new Date(currentYear, 3, 1); // April 1st
    const endDate = new Date(currentYear + 1, 2, 31); // March 31st
    fiscal = await db.fiscalYear.create({
      data: {
        year: fiscalYear,
        startDate,
        endDate,
        currentProjSeq: 0
      }
    });
  }

  // Increment sequence
  fiscal = await db.fiscalYear.update({
    where: { id: fiscal.id },
    data: { currentProjSeq: { increment: 1 } }
  });

  return `TW/${fiscalYear}/PROJ/#${fiscal.currentProjSeq.toString().padStart(4, '0')}`;
}

// POST - Create a project on behalf of another user (for INTERNAL_USER and ADMIN only)
export async function POST(request: NextRequest) {
  try {
    const internalUser = await requireInternalRole();
    const body = await request.json();

    const {
      userId, // The user this project is for
      projectTitle,
      projectName, // fallback for backward compatibility
      startDate,
      dueDate,
      submittedByInternal,
      ...formData // All other form data
    } = body;

    const title = projectTitle || projectName;

    if (!userId || !title) {
      return NextResponse.json(
        {
          success: false,
          error: 'User ID and project title are required'
        },
        { status: 400 }
      );
    }

    // Verify the target user exists and is a CLIENT
    const targetUser = await db.user.findUnique({
      where: { id: userId }
    });

    if (!targetUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Target user not found'
        },
        { status: 404 }
      );
    }

    if (targetUser.role !== 'CLIENT') {
      return NextResponse.json(
        {
          success: false,
          error: 'Can only create projects for CLIENT users'
        },
        { status: 400 }
      );
    }

    // Generate project number
    const projectNumber = await generateProjectNumber();

    // Create the project
    const project = await db.project.create({
      data: {
        projectNumber,
        userId,
        serviceType: 'PRODUCT_DEVELOPMENT',
        title,
        description:
          formData.briefOverview || `Project created internally: ${title}`,
        status: 'RFQ_SUBMITTED',
        // Store form data and internal submission info
        formData: {
          ...formData,
          submittedByInternal: true,
          submittedByInternalUserId: internalUser.id,
          submittedByInternalUserName: `${internalUser.firstName} ${internalUser.lastName}`,
          submittedAt: new Date().toISOString()
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    // Create initial status transition record
    await db.statusTransition.create({
      data: {
        projectId: project.id,
        fromStatus: null,
        toStatus: 'RFQ_SUBMITTED',
        changedById: internalUser.id,
        notes: 'Project created internally'
      }
    });

    return NextResponse.json({
      success: true,
      project
    });
  } catch (error: any) {
    console.error('Error creating project for user:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create project'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
