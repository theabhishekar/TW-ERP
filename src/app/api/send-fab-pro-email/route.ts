// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendFabProFormEmail } from '@/lib/email-service/fab-pro-email';

// Configure the runtime and maximum request size
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes timeout

export async function POST(request: NextRequest) {
  try {
    console.log('FAB & MFG Email API: Starting request processing');

    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.log('FAB & MFG Email API: No current user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('FAB & MFG Email API: Current user found:', currentUser.id);

    const body = await request.json();
    const { formData, linkData } = body;

    console.log('FAB & MFG Email API: Has link data:', !!linkData);

    // Validate required fields
    if (!formData) {
      console.log('FAB & MFG Email API: Missing required fields');
      return NextResponse.json(
        { error: 'Missing required field: formData' },
        { status: 400 }
      );
    }

    // Validate email configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('FAB & MFG Email API: Email configuration missing');
      return NextResponse.json(
        { error: 'Email service not configured' },
        { status: 500 }
      );
    }

    // Get user and CRM intake data
    console.log('FAB & MFG Email API: Fetching user data from database');
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
      include: {
        crmIntake: true
      }
    });

    if (!user) {
      console.log('FAB & MFG Email API: User not found in database');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log('FAB & MFG Email API: User email:', user.email);
    console.log(
      'FAB & MFG Email API: CRM intake email:',
      user.crmIntake?.email
    );

    // Process drive links if present
    const driveLinks: {
      engineeringDesign?: string;
      drawing2d?: string;
      advanced?: string;
    } = {};

    if (linkData) {
      for (const [key, link] of Object.entries(linkData)) {
        if (
          (key === 'engineeringDesign' ||
            key === 'advanced' ||
            key === 'drawing2d') &&
          Array.isArray(link)
        ) {
          // For arrays, we need to convert them to a single string for the email template
          // We'll join them with line breaks for display
          const validLinks = link.filter(
            (url) => url && typeof url === 'string' && url.trim()
          );
          if (validLinks.length > 0) {
            driveLinks[key as keyof typeof driveLinks] = validLinks.join('\n');
          }
        } else if (link && typeof link === 'string' && link.trim()) {
          driveLinks[key as keyof typeof driveLinks] = link;
        }
      }
    }

    console.log(
      'FAB & MFG Email API: Sending FAB & MFG form email with drive links'
    );
    const emailResult = await sendFabProFormEmail(
      formData,
      driveLinks,
      user,
      user.crmIntake
    );
    console.log('FAB & MFG Email API: Email sent successfully');

    return NextResponse.json({
      success: true,
      message: 'FAB & MFG form email sent successfully',
      emailSentTo: emailResult.email
    });
  } catch (error) {
    console.error('FAB & MFG Email API: Error occurred:', error);

    // Provide more specific error information
    let errorMessage = 'Failed to send email';
    let errorDetails = 'Unknown error';

    if (error instanceof Error) {
      errorMessage = error.message;
      errorDetails = error.stack || error.message;

      // Check for specific error types
      if (error.message.includes('EAUTH')) {
        errorMessage =
          'Email authentication failed. Please check email credentials.';
      } else if (error.message.includes('ECONNREFUSED')) {
        errorMessage =
          'Cannot connect to email server. Please check network connection.';
      } else if (error.message.includes('Invalid login')) {
        errorMessage =
          'Invalid email credentials. Please check EMAIL_USER and EMAIL_PASS.';
      }
    }

    console.error('FAB & MFG Email API: Detailed error:', errorDetails);

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    );
  }
}
