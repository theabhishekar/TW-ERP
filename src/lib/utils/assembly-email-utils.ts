// @ts-nocheck
// Utility functions for handling file data in Assembly form emails

// Convert File to base64 for API transmission
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        try {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          resolve(base64);
        } catch (error) {
          reject(new Error('Failed to process file data'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
    } catch (error) {
      reject(new Error('Failed to initialize file reader'));
    }
  });
};

// Convert File object to serializable format for API
export const serializeFile = async (file: File) => {
  try {
    const base64Data = await fileToBase64(file);
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      data: base64Data
    };
  } catch (error) {
    console.error('Failed to serialize file:', file.name, error);
    throw new Error(`Failed to process file: ${file.name}`);
  }
};

// Convert multiple files to serializable format
export const serializeFiles = async (files: { [key: string]: File | null }) => {
  const serializedFiles: { [key: string]: any } = {};

  for (const [key, file] of Object.entries(files)) {
    if (file) {
      try {
        serializedFiles[key] = await serializeFile(file);
      } catch (error) {
        console.error(`Failed to serialize file for key ${key}:`, error);
        // Continue with other files instead of failing completely
      }
    }
  }

  return serializedFiles;
};

// Send Assembly form email via API
export const sendAssemblyFormEmailViaAPI = async (
  formData: any,
  files?: { [key: string]: File | null }
) => {
  try {
    // Serialize files if present
    const fileData = files ? await serializeFiles(files) : null;

    const response = await fetch('/api/send-assembly-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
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
    console.error('Error sending Assembly form email:', error);
    throw error;
  }
};
