// @ts-nocheck
import { sendEmailWithAttachments } from '@/lib/email';
import { createAssemblyFormEmail } from '@/lib/email-templates/assembly-templates';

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

// Convert serialized file data back to Buffer for email attachments
const serializedFileToBuffer = (fileData: any): Buffer => {
  return Buffer.from(fileData.data, 'base64');
};

// Get client email from user or CRM data
const getClientEmail = (user: any, crmIntake: any): string => {
  // Priority: CRM intake email > User email
  return crmIntake?.email || user?.email || '';
};

// Send Assembly Form Email
export const sendAssemblyFormEmail = async (
  formData: any,
  fileData: { [key: string]: any } = {},
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare file info and attachments
    const fileInfo: { [key: string]: FileInfo } = {};
    const attachments: EmailAttachment[] = [];

    // Process each file data
    for (const [key, file] of Object.entries(fileData)) {
      if (file && file.data) {
        fileInfo[key] = {
          name: file.name,
          size: file.size,
          type: file.type
        };

        const fileBuffer = serializedFileToBuffer(file);
        attachments.push({
          filename: file.name,
          content: fileBuffer,
          contentType: file.type
        });
      }
    }

    // Generate email content
    const htmlContent = createAssemblyFormEmail(formData, fileInfo);
    const textContent = `Assembly Form Submission Review\n\nPlease find attached your detailed assembly form submission review with all component specifications.`;

    // Create a subject line based on the form data
    const itemCount = formData.items?.length || 0;
    const subject = `Assembly Form Submission Review - ${itemCount} Component${itemCount !== 1 ? 's' : ''} Specifications`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      subject,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`Assembly form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send Assembly form email:', error);
    throw error;
  }
};
