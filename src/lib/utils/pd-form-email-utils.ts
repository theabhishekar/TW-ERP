// @ts-nocheck
// Utility functions for handling file data in PD form emails

// Convert File to base64 for API transmission
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

// Convert File object to serializable format for API
export const serializeFile = async (file: File) => {
  const base64Data = await fileToBase64(file);
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    data: base64Data
  };
};

// Convert multiple files to serializable format
export const serializeFiles = async (files: { [key: string]: File | null }) => {
  const serializedFiles: { [key: string]: any } = {};

  for (const [key, file] of Object.entries(files)) {
    if (file) {
      serializedFiles[key] = await serializeFile(file);
    }
  }

  return serializedFiles;
};

// Send PD form email via API
export const sendPDFormEmailViaAPI = async (
  formType: 'ideation' | 'poc' | 'validation' | 'production-ready',
  formData: any,
  files?: { [key: string]: File | null }
) => {
  try {
    // Serialize files if present
    const fileData = files ? await serializeFiles(files) : null;

    const response = await fetch('/api/send-pd-form-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        formType,
        formData,
        fileData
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
    console.error('Error sending PD form email:', error);
    throw error;
  }
};
