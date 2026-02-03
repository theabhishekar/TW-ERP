// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole('ADMIN');
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const {
      firstName,
      lastName,
      department,
      fullName,
      email,
      phone,
      organizationName,
      shippingAddress,
      billingAddress,
      userType,
      otherUserType,
      projectDescription,
      discoverySource,
      otherSource
    } = body;

    // Update user basic info
    await db.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        department
      }
    });

    // Only update/create CRM intake if related fields are present
    if (
      fullName ||
      email ||
      phone ||
      organizationName ||
      shippingAddress ||
      billingAddress ||
      userType ||
      projectDescription ||
      discoverySource
    ) {
      // Update or create CRM intake
      const existingCrmIntake = await db.cRMIntake.findUnique({
        where: { userId: id }
      });

      if (existingCrmIntake) {
        await db.cRMIntake.update({
          where: { userId: id },
          data: {
            fullName,
            email,
            phone,
            organizationName,
            shippingAddress,
            billingAddress,
            userType,
            otherUserType,
            projectDescription,
            discoverySource,
            otherSource
          }
        });
      } else {
        // Ensure required fields for creation are present
        if (!fullName || !email || !phone || !projectDescription) {
          console.warn(
            'Skipping CRM Intake creation: Missing required fields (fullName, email, phone, or projectDescription)'
          );
        } else {
          await db.cRMIntake.create({
            data: {
              userId: id,
              fullName,
              email,
              phone,
              organizationName: organizationName || '',
              shippingAddress: shippingAddress || '',
              billingAddress: billingAddress || '',
              userType: userType || 'INDIVIDUAL',
              otherUserType,
              projectDescription,
              discoverySource: discoverySource || 'WEBSITE',
              otherSource,
              disclaimerAgreed: true,
              agreedAt: new Date()
            }
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
