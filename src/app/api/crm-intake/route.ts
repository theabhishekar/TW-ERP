// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { crmIntakeSchema } from '@/lib/validations/crm-intake';
import { zohoService } from '@/lib/zoho';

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

    let intake;
    if (existingIntake) {
      // Update existing intake
      intake = await db.cRMIntake.update({
        where: { id: existingIntake.id },
        data: {
          ...validatedData,
          agreedAt: new Date()
        }
      });
    } else {
      // Create new CRM intake
      intake = await db.cRMIntake.create({
        data: {
          userId: user.id,
          ...validatedData,
          projectDescription: validatedData.projectDescription || '',
          agreedAt: new Date()
        }
      });
    }

    // Sync to Zoho CRM
    let zohoResult = null;
    let zohoError = null;
    try {
      console.log('🔄 Starting Zoho CRM sync...');
      zohoResult = await zohoService.syncCRMIntakeToZoho({
        fullName: validatedData.fullName,
        email: validatedData.email,
        phone: validatedData.phone,
        organizationName: validatedData.organizationName,
        userType: validatedData.userType,
        otherUserType: validatedData.otherUserType,
        billingAddress: validatedData.billingAddress,
        shippingAddress: validatedData.shippingAddress,
        gst: validatedData.gst,
        discoverySource: validatedData.discoverySource,
        otherSource: validatedData.otherSource
      });

      console.log('✅ Zoho CRM sync successful:', zohoResult);

      // Update the CRM intake with Zoho Contact ID
      if (zohoResult && zohoResult.contactId) {
        intake = await db.cRMIntake.update({
          where: { id: intake.id },
          data: {
            zohoContactId: zohoResult.contactId
          }
        });
        console.log(
          '✅ Zoho Contact ID saved to database:',
          zohoResult.contactId
        );
      }
    } catch (error) {
      // Log Zoho error but don't fail the request
      console.error('❌ Zoho CRM sync failed:', error);
      zohoError = error instanceof Error ? error.message : 'Unknown error';
      // Continue with the response - don't block user flow if Zoho fails
    }

    return NextResponse.json({
      success: true,
      data: intake,
      zoho: zohoResult
        ? {
            synced: true,
            contactId: zohoResult.contactId,
            isNew: zohoResult.isNew
          }
        : {
            synced: false,
            error: zohoError || 'Failed to sync with Zoho CRM'
          }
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
