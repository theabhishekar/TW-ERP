// @ts-nocheck
import { sendEmailWithAttachments, sendEmail } from '../email';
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
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // No file attachments needed - only drive link in email content
    const attachments: EmailAttachment[] = [];

    // Generate email content
    const htmlContent = createIdeationFormEmail(formData);
    const textContent = `Ideation Form Submission Review for ${formData.projectTitle}\n\nPlease find the detailed form submission review in the email content below.`;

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
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // No file attachments needed - only drive links in email content
    const attachments: EmailAttachment[] = [];

    // Generate email content
    const htmlContent = createPOCFormEmail(formData);
    const textContent = `POC Form Submission Review for ${formData.projectTitle}\n\nPlease find the detailed form submission review in the email content below.`;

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
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Generate email content
    const htmlContent = createValidationFormEmail(formData);
    const textContent = `Validation Form Submission Review for ${formData.projectTitle}\n\nPlease find the detailed form submission review.`;

    // Send email
    await sendEmailWithAttachments(
      clientEmail,
      `Validation Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent,
      [] // No attachments since we're using drive links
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
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Generate email content with drive links
    const htmlContent = createProductionReadyFormEmail(formData);
    const textContent = `Production Ready Form Submission Review for ${formData.projectTitle}\n\nPlease find the detailed form submission review in the email.`;

    // Send email without attachments (using drive links instead)
    await sendEmail(
      clientEmail,
      `Production Ready Form Submission - ${formData.projectTitle}`,
      textContent,
      htmlContent
    );

    console.log(`Production Ready form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send production ready form email:', error);
    throw error;
  }
};
