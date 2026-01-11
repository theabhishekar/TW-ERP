// @ts-nocheck
/**
 * Migration utility to move existing comments from the old single-text format
 * to the new individual comment messages system
 */

import { db } from '@/lib/db';

export async function migrateExistingComments() {
  try {
    console.log('Starting migration of existing comments...');

    // Find all support requests that have comments in the old format
    const supportRequestsWithComments = await db.supportRequest.findMany({
      where: {
        comments: {
          not: null
        },
        AND: {
          comments: {
            not: ''
          }
        }
      },
      include: {
        requestedBy: true
      }
    });

    console.log(
      `Found ${supportRequestsWithComments.length} support requests with comments to migrate`
    );

    let migratedCount = 0;

    for (const request of supportRequestsWithComments) {
      if (request.comments) {
        // Create a new comment message from the old comment
        // We'll attribute it to the admin system or the original requester
        await db.supportRequestComment.create({
          data: {
            supportRequestId: request.id,
            authorId: request.requestedById, // Could also be an admin user ID
            message: `[Migrated from legacy comments]\n\n${request.comments}`
          }
        });

        // Optionally clear the old comment field
        await db.supportRequest.update({
          where: { id: request.id },
          data: { comments: null }
        });

        migratedCount++;
      }
    }

    console.log(
      `Successfully migrated ${migratedCount} comments to the new system`
    );
    return { success: true, migratedCount };
  } catch (error) {
    console.error('Error migrating comments:', error);
    return { success: false, error };
  }
}

// Helper function to create a system comment
export async function createSystemComment(
  supportRequestId: string,
  message: string,
  authorId?: string
) {
  try {
    // If no authorId provided, try to find a system admin user
    if (!authorId) {
      const adminUser = await db.user.findFirst({
        where: { role: 'ADMIN' }
      });

      if (!adminUser) {
        throw new Error('No admin user found for system comment');
      }

      authorId = adminUser.id;
    }

    const comment = await db.supportRequestComment.create({
      data: {
        supportRequestId,
        authorId,
        message
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      }
    });

    return comment;
  } catch (error) {
    console.error('Error creating system comment:', error);
    throw error;
  }
}
