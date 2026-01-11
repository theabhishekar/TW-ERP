// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import {
  getCRMUpdateApprovedEmailTemplate,
  getCRMUpdateRejectedEmailTemplate
} from '@/lib/email-templates/crm-update-templates';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user || !['ADMIN', 'MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, rejectionReason } = body;

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const updateRequest = await db.profileUpdateRequest.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!updateRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (updateRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Request already processed' },
        { status: 400 }
      );
    }

    // Update the request
    const updatedRequest = await db.profileUpdateRequest.update({
      where: { id },
      data: {
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
        reviewedAt: new Date(),
        reviewedById: user.id,
        rejectionReason: action === 'reject' ? rejectionReason : null
      }
    });

    // If approved, enable profile updates for the user
    if (action === 'approve') {
      await db.cRMIntake.update({
        where: { userId: updateRequest.userId },
        data: { canUpdate: true }
      });
    }

    // Update related support request
    await db.supportRequest.updateMany({
      where: {
        requestedById: updateRequest.userId,
        category: 'crm_update_request',
        status: 'OPEN'
      },
      data: {
        status: action === 'approve' ? 'RESOLVED' : 'CLOSED',
        comments:
          action === 'reject'
            ? rejectionReason
            : 'Profile update request approved'
      }
    });

    // Send email notification
    try {
      const userName =
        `${updateRequest.user.firstName || ''} ${updateRequest.user.lastName || ''}`.trim() ||
        'User';

      if (action === 'approve') {
        const { subject, text, html } =
          getCRMUpdateApprovedEmailTemplate(userName);
        await sendEmail(updateRequest.user.email, subject, text, html);
      } else {
        const { subject, text, html } = getCRMUpdateRejectedEmailTemplate(
          userName,
          rejectionReason
        );
        await sendEmail(updateRequest.user.email, subject, text, html);
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the request if email fails
    }

    return NextResponse.json({ success: true, data: updatedRequest });
  } catch (error) {
    console.error('Profile update request action error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
