// @ts-nocheck
// Email templates for FAB & MFG forms

interface FabProFormData {
  partName: string;
  quantity: string;
  materialType: string;
  customMaterialType?: string;
  materialGrade?: string;
  requiresQC: string;
  processFlow?: string;
  subProcess?: string;
  postProcessing?: string;
  qcNotes?: string;
  processSteps?: Array<{ step: string }>;
  agreeToDisclaimer: boolean;
}

interface LinkInfo {
  name: string;
  url: string;
}

// Helper functions for display formatting
const getMaterialTypeDisplay = (value: string, customValue?: string) => {
  const materials: Record<string, string> = {
    steel: 'Steel',
    aluminum: 'Aluminum',
    plastic: 'Plastic',
    copper: 'Copper',
    brass: 'Brass',
    titanium: 'Titanium',
    'carbon-fiber': 'Carbon Fiber',
    wood: 'Wood',
    ceramic: 'Ceramic',
    composite: 'Composite',
    other: 'Other'
  };

  if (value === 'other' && customValue) {
    return `Other: ${customValue}`;
  }

  return materials[value] || value;
};

const getProcessFlowDisplay = (value: string) => {
  const processes: Record<string, string> = {
    'cnc-machining': 'CNC Machining',
    casting: 'Casting',
    'sheet-metal': 'Sheet Metal Forming',
    'injection-molding': 'Injection Molding',
    '3d-printing': 'Additive Manufacturing (3D Printing)',
    forging: 'Forging',
    welding: 'Welding',
    other: 'Other'
  };
  return processes[value] || value;
};

// Base email template structure
const createBaseEmailTemplate = (
  title: string,
  subtitle: string,
  content: string
) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .container {
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #eee;
        }
        .header h1 {
            color: #2563eb;
            margin: 0 0 10px 0;
            font-size: 28px;
        }
        .header p {
            color: #666;
            margin: 0;
            font-size: 16px;
        }
        .section {
            margin-bottom: 30px;
            background-color: #f8fafc;
            border-radius: 8px;
            padding: 20px;
            border-left: 4px solid #10b981;
        }
        .section-title {
            color: #1f2937;
            font-size: 20px;
            font-weight: bold;
            margin: 0 0 15px 0;
            display: flex;
            align-items: center;
        }
        .section-title::before {
            content: "✅";
            margin-right: 10px;
        }
        .field {
            margin-bottom: 15px;
        }
        .field-label {
            font-weight: bold;
            color: #4b5563;
            margin-bottom: 5px;
            display: block;
        }
        .field-value {
            color: #1f2937;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .file-info {
            background-color: #e0f2fe;
            padding: 10px;
            border-radius: 4px;
            border-left: 3px solid #0284c7;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #eee;
            text-align: center;
            color: #666;
        }
        .process-steps {
            background-color: #f3f4f6;
            padding: 15px;
            border-radius: 6px;
            margin-top: 10px;
        }
        .process-step {
            margin-bottom: 8px;
            padding: 5px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
            <p>${subtitle}</p>
        </div>
        ${content}
        <div class="footer">
            <p><strong>T-Works Foundation</strong></p>
            <p>This is an automated email containing the client's FAB & MFG form submission for review.</p>
        </div>
    </div>
</body>
</html>
`;

// Create section HTML
const createSection = (
  title: string,
  fields: Array<{ label: string; value: string | null }>
) => `
<div class="section">
    <h2 class="section-title">${title}</h2>
    ${fields
      .map(
        (field) => `
        <div class="field">
            <label class="field-label">${field.label}</label>
            <div class="field-value">${field.value || 'Not provided'}</div>
        </div>
    `
      )
      .join('')}
</div>
`;

// FAB & MFG FORM EMAIL TEMPLATE
export const createFabProFormEmail = (
  formData: FabProFormData,
  driveLinks?: {
    engineeringDesign?: LinkInfo;
    drawing2d?: LinkInfo | LinkInfo[];
    advanced?: LinkInfo[];
  }
) => {
  const sections = [
    // Basic Information
    createSection('Basic Information', [
      { label: 'Part Name', value: formData.partName },
      { label: 'Quantity Required (units)', value: formData.quantity },
      {
        label: 'Material Type',
        value: getMaterialTypeDisplay(
          formData.materialType,
          formData.customMaterialType
        )
      },
      {
        label: 'Material Grade/Specification',
        value: formData.materialGrade || ''
      },
      {
        label: 'QC Verification Required',
        value: formData.requiresQC === 'yes' ? 'Yes' : 'No'
      }
    ]),

    // Drive Links
    createSection('Shared Drive Links', [
      {
        label: 'Engineering Design Files',
        value: driveLinks?.engineeringDesign
          ? (() => {
              // Handle multiple links separated by newlines
              const links = driveLinks.engineeringDesign.url
                .split('\n')
                .filter((link: any) => link.trim());
              if (links.length === 1) {
                return `<div class="file-info">📎 <a href="${links[0]}" target="_blank" style="color: #0284c7; text-decoration: none;">${driveLinks.engineeringDesign.name}</a></div>`;
              } else {
                return links
                  .map(
                    (link, index) =>
                      `<div class="file-info">📎 <a href="${link}" target="_blank" style="color: #0284c7; text-decoration: none;">Engineering Design File ${index + 1}</a></div>`
                  )
                  .join('');
              }
            })()
          : 'No drive links provided'
      },
      {
        label: '2D Drawing File',
        value: driveLinks?.drawing2d
          ? Array.isArray(driveLinks.drawing2d)
            ? driveLinks.drawing2d
                .map(
                  (link, index) =>
                    `<div class="file-info">� <a href="${link.url}" target="_blank" style="color: #0284c7; text-decoration: none;">2D File ${index + 1}: ${link.name}</a></div>`
                )
                .join('')
            : `<div class="file-info">� <a href="${driveLinks.drawing2d.url}" target="_blank" style="color: #0284c7; text-decoration: none;">${driveLinks.drawing2d.name}</a></div>`
          : 'No drive link provided'
      },
      {
        label: 'Advanced Documentation',
        value:
          driveLinks?.advanced && driveLinks.advanced.length > 0
            ? driveLinks.advanced
                .map(
                  (link, index) =>
                    `<div class="file-info">� <a href="${link.url}" target="_blank" style="color: #0284c7; text-decoration: none;">Advanced Doc ${index + 1}: ${link.name}</a></div>`
                )
                .join('')
            : 'No drive links provided'
      }
    ]),

    // QC Requirements (if QC is required)
    ...(formData.requiresQC === 'yes'
      ? [
          createSection('QC Requirements', [
            { label: 'QC Notes & Remarks', value: formData.qcNotes || '' }
          ])
        ]
      : []),

    // Advanced Requirements (if provided)
    ...(formData.processFlow || formData.subProcess || formData.postProcessing
      ? [
          createSection('Advanced Requirements', [
            {
              label: 'Process Flow',
              value: formData.processFlow
                ? getProcessFlowDisplay(formData.processFlow)
                : ''
            },
            { label: 'Sub Process', value: formData.subProcess || '' },
            {
              label: 'Post Processing Requirements',
              value: formData.postProcessing || ''
            }
          ])
        ]
      : []),

    // Process Steps (if provided)
    ...(formData.processSteps && formData.processSteps.length > 0
      ? [
          createSection('Recommended Process Flow', [
            {
              label: 'Process Steps',
              value: `<div class="process-steps">${formData.processSteps
                .map(
                  (step, index) =>
                    `<div class="process-step"><strong>Step ${index + 1}:</strong> ${step.step}</div>`
                )
                .join('')}</div>`
            }
          ])
        ]
      : []),

    // Disclaimer
    createSection('Disclaimer Agreement', [
      {
        label: 'Disclaimer Agreement',
        value: formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'
      }
    ])
  ];

  const content = sections.join('');

  return createBaseEmailTemplate(
    'FAB & MFG Form Submission Review',
    'Fabrication & Manufacturing Requirements',
    content
  );
};
