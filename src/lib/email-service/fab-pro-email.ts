import { sendEmail } from '../email';
import { createFabProFormEmail } from '../email-templates/fab-pro-templates';

interface LinkInfo {
  name: string;
  url: string;
}

// Get client email from user or CRM data
const getClientEmail = (user: any, crmIntake: any): string => {
  // Priority: CRM intake email > User email
  return crmIntake?.email || user?.email || '';
};

// Send FAB & MFG Form Email with Drive Links
export const sendFabProFormEmail = async (
  formData: any,
  driveLinks: {
    engineeringDesign?: string;
    drawing2d?: string;
    advanced?: string;
  },
  user: any,
  crmIntake: any
) => {
  try {
    const clientEmail = getClientEmail(user, crmIntake);

    if (!clientEmail) {
      throw new Error('Client email not found in user profile or CRM intake');
    }

    // Prepare link info for email template
    const linkInfo: {
      engineeringDesign?: LinkInfo;
      drawing2d?: LinkInfo;
      advanced?: LinkInfo;
    } = {};

    // Process each drive link
    for (const [key, url] of Object.entries(driveLinks)) {
      if (url && url.trim()) {
        linkInfo[key as keyof typeof linkInfo] = {
          name: getLinkDisplayName(key),
          url: url
        };
      }
    }

    // Generate email content
    const htmlContent = createFabProFormEmail(formData, linkInfo);
    const textContent = `FAB & MFG Form Submission Review for ${formData.partName}\n\nPlease find the detailed form submission review with drive links in this email.`;

    // Send email without attachments (using drive links instead)
    await sendEmail(
      clientEmail,
      `FAB & MFG Form Submission - ${formData.partName}`,
      textContent,
      htmlContent
    );

    console.log(`FAB & MFG form email sent to ${clientEmail}`);
    return { success: true, email: clientEmail };
  } catch (error) {
    console.error('Failed to send FAB & MFG form email:', error);
    throw error;
  }
};

// Helper function to get display names for link types
const getLinkDisplayName = (key: string): string => {
  const linkNames: Record<string, string> = {
    engineeringDesign: 'Engineering Design File',
    drawing2d: '2D Drawing File',
    advanced: 'Advanced Documentation'
  };
  return linkNames[key] || key;
};
