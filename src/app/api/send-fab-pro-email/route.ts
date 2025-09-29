import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendFabProFormEmail } from '@/lib/email-service/fab-pro-email';

// Configure the runtime and maximum request size
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes timeout

export async function POST(request: NextRequest) {
  try {
    console.log('FAB & PRO Email API: Starting request processing');

    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.log('FAB & PRO Email API: No current user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('FAB & PRO Email API: Current user found:', currentUser.id);

    // Handle large request bodies by streaming
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 500 * 1024 * 1024) {
      // 500MB
      return NextResponse.json(
        { error: 'File size too large. Maximum allowed size is 500MB.' },
        { status: 413 }
      );
    }

    const body = await request.json();
    const { formData, fileData } = body;

    console.log('FAB & PRO Email API: Has file data:', !!fileData);

    // Validate required fields
    if (!formData) {
      console.log('FAB & PRO Email API: Missing required fields');
      return NextResponse.json(
        { error: 'Missing required field: formData' },
        { status: 400 }
      );
    }

    // Validate email configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('FAB & PRO Email API: Email configuration missing');
      return NextResponse.json(
        { error: 'Email service not configured' },
        { status: 500 }
      );
    }

    // Get user and CRM intake data
    console.log('FAB & PRO Email API: Fetching user data from database');
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
      include: {
        crmIntake: true
      }
    });

    if (!user) {
      console.log('FAB & PRO Email API: User not found in database');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log('FAB & PRO Email API: User email:', user.email);
    console.log(
      'FAB & PRO Email API: CRM intake email:',
      user.crmIntake?.email
    );

    // Convert file data back to File-like objects if present
    const fabProFiles: {
      engineeringDesign?: File;
      drawing2d?: File;
      advanced?: File;
    } = {};

    if (fileData) {
      for (const [key, file] of Object.entries(fileData)) {
        if (file && typeof file === 'object' && 'data' in file) {
          try {
            const { name, size, type, data } = file as any;
            const buffer = Buffer.from(data, 'base64');

            fabProFiles[key as keyof typeof fabProFiles] = {
              name,
              size: size || buffer.length,
              type: type || 'application/octet-stream',
              arrayBuffer: async () =>
                buffer.buffer.slice(
                  buffer.byteOffset,
                  buffer.byteOffset + buffer.byteLength
                ),
              stream: () =>
                new ReadableStream({
                  start(controller) {
                    controller.enqueue(buffer);
                    controller.close();
                  }
                }),
              text: async () => buffer.toString(),
              slice: (start?: number, end?: number) => buffer.slice(start, end)
            } as unknown as File;
          } catch (error) {
            console.error(`Failed to reconstruct file for key ${key}:`, error);
          }
        }
      }
    }

    console.log('FAB & PRO Email API: Sending FAB & PRO form email');
    const emailResult = await sendFabProFormEmail(
      formData,
      fabProFiles,
      user,
      user.crmIntake
    );
    console.log('FAB & PRO Email API: Email sent successfully');

    return NextResponse.json({
      success: true,
      message: 'FAB & PRO form email sent successfully',
      emailSentTo: emailResult.email
    });
  } catch (error) {
    console.error('FAB & PRO Email API: Error occurred:', error);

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

    console.error('FAB & PRO Email API: Detailed error:', errorDetails);

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    );
  }
}
