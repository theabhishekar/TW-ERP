// Utility functions for handling drive links in FAB & PRO form emails

// Validate drive link URL
export const validateDriveLink = (url: string): boolean => {
  if (!url.trim()) return false;

  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

// Process drive links for email
export const processDriveLinks = (driveLinks: { [key: string]: string }) => {
  const processedLinks: { [key: string]: string } = {};

  for (const [key, link] of Object.entries(driveLinks)) {
    if (link && validateDriveLink(link)) {
      processedLinks[key] = link;
    }
  }

  return processedLinks;
};

// Send FAB & PRO form email via API with drive links
export const sendFabProFormEmailViaAPI = async (
  formData: any,
  driveLinks?: { [key: string]: string }
) => {
  try {
    // Process drive links if present
    const linkData = driveLinks ? processDriveLinks(driveLinks) : null;

    const response = await fetch('/api/send-fab-pro-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        formData,
        linkData
      })
    });

    if (!response.ok) {
      let errorMessage = 'Failed to send email';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.details || errorMessage;
      } catch (parseError) {
        console.error('Failed to parse error response:', parseError);
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error sending FAB & PRO form email:', error);
    throw error;
  }
};
