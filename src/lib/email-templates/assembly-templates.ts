// @ts-nocheck
interface FileInfo {
  name: string;
  size: number;
  type: string;
}

// Format file size for display
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

// Create HTML email template for Assembly Form
export function createAssemblyFormEmail(
  formData: any,
  fileInfo: { [key: string]: FileInfo } = {}
): string {
  const items = formData.items || [];

  const itemsHtml = items
    .map(
      (item: any, index: number) => `
    <div style="margin: 20px 0; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #fafafa;">
      <h3 style="color: #2563eb; margin: 0 0 15px 0; font-size: 18px;">Item #${item.itemNo || index + 1}</h3>
      
      <!-- Basic Information -->
      <div style="margin-bottom: 20px;">
        <h4 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Basic Information</h4>
        
        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Material:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.material || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Category / Sub-Assembly:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.categorySubAssembly || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Part Name:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.partName || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Part Description / Specifications:</strong>
          <div style="color: #6b7280; margin-top: 5px; padding: 10px; background-color: #f9fafb; border-radius: 4px;">
            ${item.partDescription || 'Not specified'}
          </div>
        </div>
      </div>

      <!-- Manufacturing & Process Details -->
      <div style="margin-bottom: 20px;">
        <h4 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Manufacturing & Process Details</h4>
        
        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Type:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.type || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Process / Vendor:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.processVendor || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Model Number for Reference:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.modelNumber || 'Not specified'}</span>
        </div>
      </div>

      <!-- Quantity Information -->
      <div style="margin-bottom: 20px;">
        <h4 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Quantity Information</h4>
        
        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Quantity:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.qty || 'Not specified'}</span>
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Units for QTY:</strong>
          <span style="color: #6b7280; margin-left: 8px;">${item.unitsForQty || 'Not specified'}</span>
        </div>
      </div>

      <!-- Advanced Requirements (Optional) -->
      ${
        item.packagingRequirements || item.specialCertifications
          ? `
      <div style="margin-bottom: 20px;">
        <h4 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Advanced Requirements</h4>
        
        ${
          item.packagingRequirements
            ? `
        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Packaging Requirements:</strong>
          <div style="color: #6b7280; margin-top: 5px; padding: 10px; background-color: #f9fafb; border-radius: 4px; border-left: 3px solid #2563eb;">
            ${item.packagingRequirements}
          </div>
        </div>
        `
            : ''
        }

        ${
          item.specialCertifications
            ? `
        <div style="margin-bottom: 12px;">
          <strong style="color: #374151;">Special Certifications / Standards:</strong>
          <div style="color: #6b7280; margin-top: 5px; padding: 10px; background-color: #f9fafb; border-radius: 4px; border-left: 3px solid #2563eb;">
            ${item.specialCertifications}
          </div>
        </div>
        `
            : ''
        }
      </div>
      `
          : ''
      }
    </div>
  `
    )
    .join('');

  // Generate file attachments section
  const attachmentsHtml =
    Object.keys(fileInfo).length > 0
      ? `
    <div style="margin: 30px 0; padding: 20px; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
      <h3 style="color: #2563eb; margin: 0 0 15px 0; font-size: 16px;">📎 Attached Files</h3>
      ${Object.entries(fileInfo)
        .map(
          ([key, file]) => `
        <div style="margin: 8px 0; padding: 8px; background-color: white; border-radius: 4px; border: 1px solid #e5e7eb;">
          <span style="color: #374151; font-weight: 500;">${file.name}</span>
          <span style="color: #6b7280; margin-left: 8px; font-size: 14px;">(${formatFileSize(file.size)})</span>
        </div>
      `
        )
        .join('')}
    </div>
  `
      : '';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Assembly Form Submission Review</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f5f5f5;">
      <div style="max-width: 800px; margin: 0 auto; background-color: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700;">Assembly Form Submission</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Component Specifications Review</p>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">
          
          <!-- Summary -->
          <div style="margin-bottom: 30px; padding: 20px; background-color: #f0f9ff; border-radius: 8px; border-left: 4px solid #2563eb;">
            <h2 style="color: #1e40af; margin: 0 0 15px 0; font-size: 20px;">📋 Submission Summary</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
              <div>
                <strong style="color: #374151;">Total Components:</strong>
                <span style="color: #6b7280; margin-left: 8px;">${items.length}</span>
              </div>
              <div>
                <strong style="color: #374151;">Disclaimer Agreement:</strong>
                <span style="color: ${formData.disclaimerAgreed ? '#16a34a' : '#dc2626'}; margin-left: 8px; font-weight: 600;">
                  ${formData.disclaimerAgreed ? '✓ Confirmed' : '✗ Not Confirmed'}
                </span>
              </div>
            </div>
          </div>

          <!-- Items -->
          <div style="margin-bottom: 30px;">
            <h2 style="color: #1e40af; margin: 0 0 20px 0; font-size: 20px;">🔧 Component Details</h2>
            ${itemsHtml}
          </div>

          ${attachmentsHtml}

          <!-- Disclaimer Agreement -->
          <div style="margin: 30px 0; padding: 20px; background-color: #f8f9fa; border-radius: 8px; border: 1px solid #e5e7eb;">
            <h3 style="color: #2563eb; margin: 0 0 15px 0; font-size: 16px;">📋 Disclaimer Agreement</h3>
            <div style="padding: 15px; background-color: #f1f5f9; border-radius: 6px; border-left: 3px solid #2563eb;">
              <p style="color: #6b7280; margin: 0 0 15px 0; line-height: 1.5; font-size: 14px;">
                The deliverables provided at this stage—research documentation, product requirement definitions, 
                and architectural diagrams—are intended solely to help define and structure your project requirements. 
                These outputs do not represent a finalized product but serve as a foundation to assess feasibility 
                and enable progression to the next stage. By engaging with this process, you acknowledge that the 
                current scope is limited to these preparatory deliverables for product development.
              </p>
              <div style="display: flex; align-items: center; gap: 8px;">
                ${
                  formData.disclaimerAgreed
                    ? `
                  <span style="color: #16a34a; font-size: 16px;">✓</span>
                  <span style="color: #16a34a; font-weight: 600;">Agreement confirmed</span>
                `
                    : `
                  <span style="color: #dc2626; font-size: 16px;">✗</span>
                  <span style="color: #dc2626; font-weight: 600;">Agreement required</span>
                `
                }
              </div>
            </div>
          </div>

          <!-- Footer Message -->
          <div style="margin-top: 40px; padding: 20px; background-color: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb;">
            <h3 style="color: #2563eb; margin: 0 0 10px 0; font-size: 16px;">Next Steps</h3>
            <p style="color: #6b7280; margin: 0; line-height: 1.5;">
              Thank you for your assembly form submission. Our team will review your component specifications. 
              We'll contact you within 2-3 business days to discuss the next steps in your assembly project.
            </p>
          </div>

          <!-- Contact Information -->
          <div style="margin-top: 20px; padding: 15px; background-color: #fef3c7; border-radius: 6px; border-left: 3px solid #f59e0b;">
            <p style="color: #92400e; margin: 0; font-size: 14px;">
              <strong>Questions?</strong> Feel free to reach out to our team for any clarifications or additional requirements.
            </p>
          </div>

        </div>
      </div>
    </body>
    </html>
  `;
}
