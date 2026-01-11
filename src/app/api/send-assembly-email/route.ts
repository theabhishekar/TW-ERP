// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendAssemblyFormEmail } from '@/lib/email-service/assembly-email';

export async function POST(request: NextRequest) {
  try {
    console.log('Assembly Email API: Starting request processing');

    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.log('Assembly Email API: No current user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Assembly Email API: Current user found:', currentUser.id);

    const body = await request.json();
    const { formData, fileData } = body;

    console.log('Assembly Email API: Has file data:', !!fileData);

    // Validate required fields
    if (!formData) {
      console.log('Assembly Email API: Missing required fields');
      return NextResponse.json(
        { error: 'Missing required field: formData' },
        { status: 400 }
      );
    }

    // Validate email configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Assembly Email API: Email configuration missing');
      return NextResponse.json(
        { error: 'Email service not configured' },
        { status: 500 }
      );
    }

    // Get user and CRM intake data
    console.log('Assembly Email API: Fetching user data from database');
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
      include: {
        crmIntake: true
      }
    });

    if (!user) {
      console.log('Assembly Email API: User not found in database');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log('Assembly Email API: User data fetched successfully');

    // Convert file data back to proper format for email service
    let assemblyFiles: { [key: string]: any } = {};
    if (fileData) {
      console.log('Assembly Email API: Processing file data');
      try {
        assemblyFiles = fileData;
        console.log(
          'Assembly Email API: File data processed, keys:',
          Object.keys(assemblyFiles)
        );
      } catch (fileError) {
        console.error('Assembly Email API: Error processing files:', fileError);
        // Continue without files rather than failing
        assemblyFiles = {};
      }
    }

    console.log('Assembly Email API: Sending Assembly form email');
    const emailResult = await sendAssemblyFormEmail(
      formData,
      assemblyFiles,
      user,
      user.crmIntake
    );
    console.log('Assembly Email API: Email sent successfully');

    return NextResponse.json({
      success: true,
      message: 'Assembly form email sent successfully',
      emailSentTo: emailResult.email
    });
  } catch (error) {
    console.error('Assembly Email API: Error occurred:', error);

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

    console.error('Assembly Email API: Detailed error:', errorDetails);

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    );
  }
}
