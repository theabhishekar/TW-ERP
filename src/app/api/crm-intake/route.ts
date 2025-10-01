import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { crmIntakeSchema } from '@/lib/validations/crm-intake';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = crmIntakeSchema.parse(body);

    // Check if CRM intake already exists
    const existingIntake = await db.cRMIntake.findUnique({
      where: { userId: user.id }
    });

    if (existingIntake) {
      // Update existing intake
      const updatedIntake = await db.cRMIntake.update({
        where: { id: existingIntake.id },
        data: {
          ...validatedData,
          agreedAt: new Date()
        }
      });

      return NextResponse.json({
        success: true,
        data: updatedIntake
      });
    }

    // Create new CRM intake
    const newIntake = await db.cRMIntake.create({
      data: {
        userId: user.id,
        ...validatedData,
        projectDescription: validatedData.projectDescription || '',
        agreedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      data: newIntake
    });
  } catch (error) {
    console.error('CRM Intake submission error:', error);

    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal Server Error',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!user.crmIntake) {
      return NextResponse.json({ data: null }, { status: 200 });
    }

    return NextResponse.json({
      success: true,
      data: user.crmIntake
    });
  } catch (error) {
    console.error('CRM Intake fetch error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
