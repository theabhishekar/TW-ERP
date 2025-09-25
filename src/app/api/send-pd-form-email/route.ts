import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  sendIdeationFormEmail,
  sendPOCFormEmail,
  sendValidationFormEmail,
  sendProductionReadyFormEmail
} from '@/lib/email-service/pd-form-email';

export async function POST(request: NextRequest) {
  try {
    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { formType, formData, fileData } = body;

    // Validate required fields
    if (!formType || !formData) {
      return NextResponse.json(
        { error: 'Missing required fields: formType and formData' },
        { status: 400 }
      );
    }

    // Get user and CRM intake data
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
      include: {
        crmIntake: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let emailResult;

    switch (formType) {
      case 'ideation':
        // Convert file data back to File object if present
        let selectedFile: File | null = null;
        if (fileData && fileData.selectedFile) {
          const { name, size, type, data } = fileData.selectedFile;
          if (data) {
            const buffer = Buffer.from(data, 'base64');
            selectedFile = new File([buffer], name, { type });
          }
        }

        emailResult = await sendIdeationFormEmail(
          formData,
          selectedFile,
          user,
          user.crmIntake
        );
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
              const { name, size, type, data } = file as any;
              if (data) {
                const buffer = Buffer.from(data, 'base64');
                pocFiles[key as keyof typeof pocFiles] = new File(
                  [buffer],
                  name,
                  { type }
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
              const { name, size, type, data } = file as any;
              if (data) {
                const buffer = Buffer.from(data, 'base64');
                validationFiles[key as keyof typeof validationFiles] = new File(
                  [buffer],
                  name,
                  { type }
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
              const { name, size, type, data } = file as any;
              if (data) {
                const buffer = Buffer.from(data, 'base64');
                productionFiles[key as keyof typeof productionFiles] = new File(
                  [buffer],
                  name,
                  { type }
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
    console.error('Error sending PD form email:', error);
    return NextResponse.json(
      {
        error: 'Failed to send email',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
