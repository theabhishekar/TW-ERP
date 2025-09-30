import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  sendIdeationFormEmail,
  sendPOCFormEmail,
  sendValidationFormEmail,
  sendProductionReadyFormEmail
} from '@/lib/email-service/pd-form-email';

// Configure API route to handle larger payloads (50MB limit)
export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds timeout

export async function POST(request: NextRequest) {
  try {
    console.log('PD Form Email API: Starting request processing');

    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.log('PD Form Email API: No current user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('PD Form Email API: Current user found:', currentUser.id);

    const body = await request.json();
    const { formType, formData, fileData } = body;

    console.log('PD Form Email API: Form type:', formType);
    console.log('PD Form Email API: Has file data:', !!fileData);

    // Validate required fields
    if (!formType || !formData) {
      console.log('PD Form Email API: Missing required fields');
      return NextResponse.json(
        { error: 'Missing required fields: formType and formData' },
        { status: 400 }
      );
    }

    // Validate email configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('PD Form Email API: Email configuration missing');
      return NextResponse.json(
        { error: 'Email service not configured' },
        { status: 500 }
      );
    }

    // Get user and CRM intake data
    console.log('PD Form Email API: Fetching user data from database');
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
      include: {
        crmIntake: true
      }
    });

    if (!user) {
      console.log('PD Form Email API: User not found in database');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log('PD Form Email API: User email:', user.email);
    console.log('PD Form Email API: CRM intake email:', user.crmIntake?.email);

    let emailResult;

    switch (formType) {
      case 'ideation':
        // Convert file data back to File-like object if present
        let selectedFile: File | null = null;
        if (fileData && fileData.selectedFile) {
          try {
            const { name, size, type, data } = fileData.selectedFile;
            const buffer = Buffer.from(data, 'base64');

            // Create a File-like object that works in Node.js environment
            selectedFile = {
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
            console.error('Failed to reconstruct file from data:', error);
            selectedFile = null;
          }
        }

        console.log('PD Form Email API: Sending ideation form email');
        emailResult = await sendIdeationFormEmail(
          formData,
          selectedFile,
          user,
          user.crmIntake
        );
        console.log('PD Form Email API: Ideation email sent successfully');
        break;

      case 'poc':
        // Convert multiple files
        const pocFiles: {
          pocReference?: File;
          featuresList?: File;
          additional?: File;
        } = {};
        if (fileData) {
          for (const [key, file] of Object.entries(fileData)) {
            if (file && typeof file === 'object' && 'data' in file) {
              try {
                const { name, size, type, data } = file as any;
                const buffer = Buffer.from(data, 'base64');

                pocFiles[key as keyof typeof pocFiles] = {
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
                  slice: (start?: number, end?: number) =>
                    buffer.slice(start, end)
                } as unknown as File;
              } catch (error) {
                console.error(
                  `Failed to reconstruct file for key ${key}:`,
                  error
                );
              }
            }
          }
        }

        emailResult = await sendPOCFormEmail(
          formData,
          pocFiles,
          user,
          user.crmIntake
        );
        break;

      case 'validation':
        // Convert validation files
        const validationFiles: { mvpReference?: File; additional?: File } = {};
        if (fileData) {
          for (const [key, file] of Object.entries(fileData)) {
            if (file && typeof file === 'object' && 'data' in file) {
              try {
                const { name, size, type, data } = file as any;
                const buffer = Buffer.from(data, 'base64');

                validationFiles[key as keyof typeof validationFiles] = {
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
                  slice: (start?: number, end?: number) =>
                    buffer.slice(start, end)
                } as unknown as File;
              } catch (error) {
                console.error(
                  `Failed to reconstruct file for key ${key}:`,
                  error
                );
              }
            }
          }
        }

        emailResult = await sendValidationFormEmail(
          formData,
          validationFiles,
          user,
          user.crmIntake
        );
        break;

      case 'production-ready':
        // Convert production ready files
        const productionFiles: { bom?: File; additional?: File } = {};
        if (fileData) {
          for (const [key, file] of Object.entries(fileData)) {
            if (file && typeof file === 'object' && 'data' in file) {
              try {
                const { name, size, type, data } = file as any;
                const buffer = Buffer.from(data, 'base64');

                productionFiles[key as keyof typeof productionFiles] = {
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
                  slice: (start?: number, end?: number) =>
                    buffer.slice(start, end)
                } as unknown as File;
              } catch (error) {
                console.error(
                  `Failed to reconstruct file for key ${key}:`,
                  error
                );
              }
            }
          }
        }

        emailResult = await sendProductionReadyFormEmail(
          formData,
          productionFiles,
          user,
          user.crmIntake
        );
        break;

      default:
        return NextResponse.json(
          { error: `Unsupported form type: ${formType}` },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `${formType} form email sent successfully`,
      emailSentTo: emailResult.email
    });
  } catch (error) {
    console.error('PD Form Email API: Error occurred:', error);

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

    console.error('PD Form Email API: Detailed error:', errorDetails);

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    );
  }
}
