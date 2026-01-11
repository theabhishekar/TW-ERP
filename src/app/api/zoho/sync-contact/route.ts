// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { zohoService } from '@/lib/zoho';

/**
 * POST /api/zoho/sync-contact
 * Manually sync a user's CRM intake data to Zoho CRM
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's CRM intake data
    const crmIntake = await db.cRMIntake.findUnique({
      where: { userId: user.id }
    });

    if (!crmIntake) {
      return NextResponse.json(
        {
          error:
            'CRM intake data not found. Please complete the CRM intake form first.'
        },
        { status: 404 }
      );
    }

    // Sync to Zoho CRM
    const result = await zohoService.syncCRMIntakeToZoho({
      fullName: crmIntake.fullName,
      email: crmIntake.email,
      phone: crmIntake.phone,
      organizationName: crmIntake.organizationName || undefined,
      userType: crmIntake.userType,
      otherUserType: crmIntake.otherUserType || undefined,
      billingAddress: crmIntake.billingAddress,
      shippingAddress: crmIntake.shippingAddress,
      gst: crmIntake.gst || undefined,
      discoverySource: crmIntake.discoverySource,
      otherSource: crmIntake.otherSource || undefined
    });

    return NextResponse.json({
      success: true,
      message: result.isNew
        ? 'Contact created in Zoho CRM'
        : 'Contact updated in Zoho CRM',
      contactId: result.contactId,
      isNew: result.isNew
    });
  } catch (error) {
    console.error('Zoho sync error:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to sync with Zoho CRM'
      },
      { status: 500 }
    );
  }
}
