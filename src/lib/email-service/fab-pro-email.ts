import { sendEmailWithAttachments } from '../email';
import { createFabProFormEmail } from '../email-templates/fab-pro-templates';

interface FileInfo {
  name: string;
  size: number;
  type: string;
}

interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

// Convert File objects to Buffer for email attachments
const fileToBuffer = async (file: File): Promise<Buffer> => {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

// Get client email from user or CRM data
const getClientEmail = (user: any, crmIntake: any): string => {
  // Priority: CRM intake email > User email
  return crmIntake?.email || user?.email || '';
};

// Send FAB & PRO Form Email
export const sendFabProFormEmail = async (
  formData: any,
  selectedFiles: {
    engineeringDesign?: File;
    drawing2d?: File;
    advanced?: File;
  },
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare file info and attachments
    const fileInfo: {
      engineeringDesign?: FileInfo;
      drawing2d?: FileInfo;
      advanced?: FileInfo;
    } = {};
    const attachments: EmailAttachment[] = [];

    // Process each file
    for (const [key, file] of Object.entries(selectedFiles)) {
      if (file) {
        fileInfo[key as keyof typeof fileInfo] = {
          name: file.name,
          size: file.size,
          type: file.type
        };

        const fileBuffer = await fileToBuffer(file);
        attachments.push({
          filename: file.name,
          content: fileBuffer,
          contentType: file.type
        });
      }
    }

    // Generate email content
    const htmlContent = createFabProFormEmail(formData, fileInfo);
    const textContent = `FAB & PRO Form Submission Review for ${formData.partName}\n\nPlease find attached the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `FAB & PRO Form Submission - ${formData.partName}`,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`FAB & PRO form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send FAB & PRO form email:', error);
    throw error;
  }
};
