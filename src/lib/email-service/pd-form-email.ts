import { sendEmailWithAttachments } from '../email';
import {
  createIdeationFormEmail,
  createPOCFormEmail,
  createValidationFormEmail,
  createProductionReadyFormEmail
} from '../email-templates/pd-form-templates';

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

// Send Ideation Form Email
export const sendIdeationFormEmail = async (
  formData: any,
  selectedFile: File | null,
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare file info and attachments
    let fileInfo: FileInfo | undefined;
    const attachments: EmailAttachment[] = [];

    if (selectedFile) {
      fileInfo = {
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type
      };

      // Add file as attachment
      const fileBuffer = await fileToBuffer(selectedFile);
      attachments.push({
        filename: selectedFile.name,
        content: fileBuffer,
        contentType: selectedFile.type
      });
    }

    // Generate email content
    const htmlContent = createIdeationFormEmail(formData, fileInfo);
    const textContent = `Ideation Form Submission Review for ${formData.projectTitle}\n\nPlease find attached the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `Ideation Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`Ideation form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send ideation form email:', error);
    throw error;
  }
};

// Send POC Form Email
export const sendPOCFormEmail = async (
  formData: any,
  selectedFiles: {
    pocReference?: File;
    featuresList?: File;
    additional?: File;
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
      pocReference?: FileInfo;
      featuresList?: FileInfo;
      additional?: FileInfo;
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
    const htmlContent = createPOCFormEmail(formData, fileInfo);
    const textContent = `POC Form Submission Review for ${formData.projectTitle}\n\nPlease find attached the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `POC Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`POC form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send POC form email:', error);
    throw error;
  }
};

// Send Validation Form Email
export const sendValidationFormEmail = async (
  formData: any,
  selectedFiles: { mvpReference?: File; additional?: File },
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare file info and attachments
    const fileInfo: { mvpReference?: FileInfo; additional?: FileInfo } = {};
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
    const htmlContent = createValidationFormEmail(formData, fileInfo);
    const textContent = `Validation Form Submission Review for ${formData.projectTitle}\n\nPlease find attached the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `Validation Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`Validation form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send validation form email:', error);
    throw error;
  }
};

// Send Production Ready Form Email
export const sendProductionReadyFormEmail = async (
  formData: any,
  selectedFiles: { bom?: File; additional?: File },
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare file info and attachments
    const fileInfo: { bom?: FileInfo; additional?: FileInfo } = {};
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
    const htmlContent = createProductionReadyFormEmail(formData, fileInfo);
    const textContent = `Production Ready Form Submission Review for ${formData.projectTitle}\n\nPlease find attached the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `Production Ready Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent,
      attachments
    );

    console.log(`Production Ready form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send production ready form email:', error);
    throw error;
  }
};
