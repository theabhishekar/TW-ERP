import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check if user is admin
    await requireAdminRole();

    const { id } = await params;

    // Don't allow deleting themselves
    const currentUser = await requireAdminRole();
    if (currentUser.id === id) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await db.user.findUnique({
      where: { id }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Delete related records first to avoid foreign key constraints
    await db.$transaction(async (tx) => {
      // Delete support requests assigned to this user (set assignedToId to null)
      await tx.supportRequest.updateMany({
        where: { assignedToId: id },
        data: { assignedToId: null }
      });

      // Delete support requests created by this user
      await tx.supportRequest.deleteMany({
        where: { requestedById: id }
      });

      // Delete status transitions created by this user
      await tx.statusTransition.deleteMany({
        where: { changedById: id }
      });

      // Delete orders created by this user
      await tx.order.deleteMany({
        where: { createdById: id }
      });

      // Delete orders belonging to this user
      await tx.order.deleteMany({
        where: { userId: id }
      });

      // Delete projects belonging to this user
      await tx.project.deleteMany({
        where: { userId: id }
      });

      // Delete CRM intake record
      await tx.cRMIntake.deleteMany({
        where: { userId: id }
      });

      // Delete OTP tokens
      await tx.oTPToken.deleteMany({
        where: { userId: id }
      });

      // Delete sessions
      await tx.session.deleteMany({
        where: { userId: id }
      });

      // Finally, delete the user
      await tx.user.delete({
        where: { id }
      });
    });

    return NextResponse.json({
      message: 'User deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete user error:', error);

    if (
      error.message.includes('Admin') ||
      error.message.includes('Unauthorized')
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check if user is admin
    await requireAdminRole();

    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      include: {
        crmIntake: true,
        _count: {
          select: {
            projects: true,
            orders: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error('Get user error:', error);

    if (
      error.message.includes('Admin') ||
      error.message.includes('Unauthorized')
    ) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({ error: 'Failed to get user' }, { status: 500 });
  }
}
