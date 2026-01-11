// @ts-nocheck
// Email templates for Product Development forms
// Mirrors the exact structure and order of review pages

interface BaseFormData {
  projectTitle: string;
  briefOverview: string;
  applicationUseCase: string;
  organizationName: string;
  experience: string;
  isPartOfLargerProject: string;
  projectDuration: string;
  projectDomain?: string;
  technicalChallenges: string;
  parallelProducts: string;
  backgroundWork: string;
  fundingSource: string;
  otherFunding?: string;
  driveLink?: string[];
  agreeToDisclaimer: boolean;
}

interface IdeationFormData extends BaseFormData {
  valueProposition: string;
  threeFunctions: string;
  coreFeatures: string;
}

interface POCFormData extends BaseFormData {
  hasPrototype: string;
  otherPrototype?: string;
  intendedUsers: string;
  testingNeeds: string[];
  otherTesting?: string;
  testingUsage: string;
  performanceBenchmarks: string;
  featuresList: string;
  driveLinks?: {
    pocReference?: string;
    additional?: string[];
  };
}

interface ValidationFormData extends BaseFormData {
  hasValidatedMVP: string;
  validatedMVPOther?: string;
  servicesRequired: string[];
  servicesRequiredOther?: string;
  expectedDeliverables: string;
  hasConductedTrials: string;
  trialsOther?: string;
  feedbackResults: string;
  aimingMassProduction: string;
  firstBatchVolume: string;
  yearlyProductionVolume: string;
  requirePackaging: string;
  ongoingSupport: string;
  driveLinks?: {
    mvpReference?: string[];
    additional?: string[];
  };
}

interface ProductionReadyFormData extends BaseFormData {
  supportAreas: string[];
  supportAreasOther?: string;
  productionType: string;
  manufacturingLimitations: string;
  materialLimitations: string;
  hasExistingSuppliers: string;
  needsQualityControl: string;
  certificationStandards: string;
  requiresEnvironmentalTesting: string;
  driveLinks?: {
    bom?: string[];
    additional?: string[];
  };
}

interface FileInfo {
  name: string;
  size: number;
  type: string;
}

// Helper functions for display formatting
const formatMultipleDriveLinks = (
  links: string[] | undefined,
  fallbackText: string = 'No additional drive links provided'
) => {
  if (!links || links.length === 0) {
    return fallbackText;
  }

  return links
    .map(
      (link, index) =>
        `<div class="drive-link" style="margin-bottom: 8px;">🔗 <a href="${link}" target="_blank" rel="noopener noreferrer" style="color: #0066cc; text-decoration: underline;">${link}</a></div>`
    )
    .join('');
};

const formatMultipleDriveLinksPlain = (
  links: string[] | undefined,
  fallbackText: string = 'No additional drive links provided'
) => {
  if (!links || links.length === 0) {
    return fallbackText;
  }

  return links
    .map(
      (link, index) =>
        `<a href="${link}" target="_blank" style="color: #0066cc; text-decoration: none;">🔗 ${link}</a>`
    )
    .join('<br>');
};

const getExperienceDisplay = (value: string) => {
  const experienceMap: Record<string, string> = {
    beginner: 'Beginner / Hobbyist',
    student: 'Student',
    'professional-less': 'Professional (less than 5 years)',
    'professional-more': 'Professional (5+ years)'
  };
  return experienceMap[value] || value;
};

const getFundingDisplay = (value: string) => {
  const fundingMap: Record<string, string> = {
    'self-funded': 'Self-funded',
    investors: 'Investors',
    grants: 'Grants',
    other: 'Other'
  };
  return fundingMap[value] || value;
};

const getPrototypeDisplay = (value: string) => {
  const prototypeMap: Record<string, string> = {
    'working-prototype': 'Yes, a working prototype',
    'basic-proof': 'Yes, basic proof of concept',
    'design-concepts': 'Design concepts only',
    other: 'Other'
  };
  return prototypeMap[value] || value;
};

const getProductionTypeDisplay = (value: string) => {
  const typeMap: Record<string, string> = {
    job: 'Job',
    batch: 'Batch',
    mass: 'Mass'
  };
  return typeMap[value] || value;
};

const wordCount = (text: string) =>
  text
    .trim()
    .split(/\s+/)
    .filter((word: any) => word.length > 0).length;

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
        .disclaimer {
            background-color: #fef3c7;
            padding: 15px;
            border-radius: 6px;
            border-left: 4px solid #f59e0b;
            margin-top: 20px;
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
            <p>This is an automated email containing the client's form submission for review.</p>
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

// IDEATION FORM EMAIL TEMPLATE
export const createIdeationFormEmail = (formData: IdeationFormData) => {
  const sections = [
    // Project Information
    createSection('Project Information', [
      { label: 'Project Title / Name', value: formData.projectTitle },
      {
        label: `Brief Overview (${wordCount(formData.briefOverview)}/150 words)`,
        value: formData.briefOverview
      },
      { label: 'Application / Use Case', value: formData.applicationUseCase }
    ]),

    // Team & Experience
    createSection('Team & Experience', [
      { label: 'Organization / Team Name', value: formData.organizationName },
      {
        label: 'Experience Level',
        value: getExperienceDisplay(formData.experience)
      },
      {
        label: 'Part of Larger Project',
        value: formData.isPartOfLargerProject === 'yes' ? 'Yes' : 'No'
      },
      { label: 'Project Duration', value: formData.projectDuration },
      { label: 'Project Domain', value: formData.projectDomain || '' }
    ]),

    // Product Details
    createSection('Product Details', [
      {
        label: `Value Proposition (${wordCount(formData.valueProposition)}/150 words)`,
        value: formData.valueProposition
      },
      { label: 'Three Functions to Validate', value: formData.threeFunctions },
      {
        label: `Core Features (${wordCount(formData.coreFeatures)}/150 words)`,
        value: formData.coreFeatures
      },
      { label: 'Technical Challenges', value: formData.technicalChallenges },
      { label: 'Parallel Products', value: formData.parallelProducts },
      { label: 'Background Work', value: formData.backgroundWork }
    ]),

    // Additional Information
    createSection('Additional Information', [
      {
        label: 'Additional Files (Drive Link)',
        value: formatMultipleDriveLinks(
          formData.driveLink,
          'No additional files shared'
        )
      },
      {
        label: 'Funding Source',
        value: `${getFundingDisplay(formData.fundingSource)}${formData.fundingSource === 'other' && formData.otherFunding ? ` - ${formData.otherFunding}` : ''}`
      },
      {
        label: 'Disclaimer Agreement',
        value: formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'
      }
    ])
  ];

  const content = sections.join('');

  return createBaseEmailTemplate(
    'Ideation Form Submission Review',
    'TRL 0-3 - Idea / Concept Validation',
    content
  );
};

// POC FORM EMAIL TEMPLATE
export const createPOCFormEmail = (formData: POCFormData) => {
  const sections = [
    // Project Information
    createSection('Project Information', [
      { label: 'Project Title / Name', value: formData.projectTitle },
      {
        label: `Brief Overview (${wordCount(formData.briefOverview)}/150 words)`,
        value: formData.briefOverview
      },
      { label: 'Application / Use Case', value: formData.applicationUseCase }
    ]),

    // Team & Experience
    createSection('Team & Experience', [
      { label: 'Organization / Team Name', value: formData.organizationName },
      {
        label: 'Experience Level',
        value: getExperienceDisplay(formData.experience)
      },
      {
        label: 'Part of Larger Project',
        value: formData.isPartOfLargerProject === 'yes' ? 'Yes' : 'No'
      },
      { label: 'Project Duration', value: formData.projectDuration },
      { label: 'Project Domain', value: formData.projectDomain || '' }
    ]),

    // Proof of Concept Details
    createSection('Proof of Concept Details', [
      {
        label: 'Prototype Status',
        value: `${getPrototypeDisplay(formData.hasPrototype)}${formData.hasPrototype === 'other' && formData.otherPrototype ? ` - ${formData.otherPrototype}` : ''}`
      },
      // Only include POC Reference if user has prototype
      ...(formData.hasPrototype === 'yes' ||
      formData.hasPrototype === 'yes-iterations'
        ? [
            {
              label: 'POC Reference Document',
              value: formData.driveLinks?.pocReference
                ? `<div class="drive-link">🔗 <a href="${formData.driveLinks.pocReference}" target="_blank" rel="noopener noreferrer" style="color: #0066cc; text-decoration: underline;">${formData.driveLinks.pocReference}</a></div>`
                : 'No drive link provided'
            }
          ]
        : []),
      {
        label: 'Features List and Supporting Technologies',
        value: formData.featuresList || 'Not provided'
      },
      { label: 'Intended Users', value: formData.intendedUsers }
    ]),

    // Testing Requirements
    createSection('Testing Requirements', [
      {
        label: 'Testing Needs',
        value:
          formData.testingNeeds.length > 0
            ? `${formData.testingNeeds.filter((t: any) => t !== 'Other').join(', ')}${formData.testingNeeds.includes('Other') && formData.otherTesting ? `, Other: ${formData.otherTesting}` : ''}`
            : 'Not provided'
      },
      { label: 'Testing Usage', value: formData.testingUsage },
      { label: 'Performance Benchmarks', value: formData.performanceBenchmarks }
    ]),

    // Additional Information
    createSection('Additional Information', [
      { label: 'Technical Challenges', value: formData.technicalChallenges },
      { label: 'Parallel Products', value: formData.parallelProducts },
      { label: 'Background Work', value: formData.backgroundWork },
      {
        label: 'Additional Files',
        value: formatMultipleDriveLinks(
          formData.driveLinks?.additional,
          'No additional drive link provided'
        )
      },
      {
        label: 'Funding Source',
        value: `${getFundingDisplay(formData.fundingSource)}${formData.fundingSource === 'other' && formData.otherFunding ? ` - ${formData.otherFunding}` : ''}`
      }
    ]),

    // Disclaimer
    createSection('Disclaimer', [
      {
        label: 'Disclaimer Agreement',
        value: formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'
      }
    ])
  ];

  const content = sections.join('');

  return createBaseEmailTemplate(
    'POC Form Submission Review',
    'TRL 4-6 - Technology validated in lab environment',
    content
  );
};

// VALIDATION FORM EMAIL TEMPLATE
export const createValidationFormEmail = (formData: ValidationFormData) => {
  const sections = [
    // 1. Project Information
    createSection('1. Project Information', [
      { label: 'Project Title / Name *', value: formData.projectTitle },
      {
        label: `Brief Overview (150 words only) * (${wordCount(formData.briefOverview)}/150 words)`,
        value: formData.briefOverview
      },
      { label: 'Application / Use Case *', value: formData.applicationUseCase }
    ]),

    // 2. Team & Experience
    createSection('2. Team & Experience', [
      { label: 'Organization / Team Name *', value: formData.organizationName },
      {
        label: 'Experience Level *',
        value: getExperienceDisplay(formData.experience)
      },
      {
        label: 'Part of Larger Project *',
        value: formData.isPartOfLargerProject === 'yes' ? 'Yes' : 'No'
      },
      { label: 'Project Duration *', value: formData.projectDuration },
      { label: 'Project Domain *', value: formData.projectDomain || '' }
    ]),

    // 3. MVP Validation & Files
    createSection('3. MVP Validation & Files', [
      {
        label:
          'Have you defined a validated MVP to move to production ready prototype',
        value:
          formData.hasValidatedMVP === 'yes'
            ? 'Yes'
            : formData.hasValidatedMVP === 'no'
              ? 'No'
              : formData.hasValidatedMVP === 'other'
                ? `Other: ${formData.validatedMVPOther}`
                : 'Not provided'
      },
      {
        label: 'MVP Reference Files',
        value: formatMultipleDriveLinks(
          formData.driveLinks?.mvpReference,
          'No drive link provided'
        )
      }
    ]),

    // 4. Services and Support
    createSection('4. Services and Support', [
      {
        label: 'Services Required *',
        value:
          formData.servicesRequired && formData.servicesRequired.length > 0
            ? formData.servicesRequired
                .map((service: any) => {
                  if (service === 'Other' && formData.servicesRequiredOther) {
                    return `Other: ${formData.servicesRequiredOther}`;
                  }
                  return service;
                })
                .join(', ')
            : 'Not provided'
      },
      { label: 'Expected Deliverables *', value: formData.expectedDeliverables }
    ]),

    // 5. Testing and Production
    createSection('5. Testing and Production', [
      {
        label: 'Have you conducted trials? *',
        value: `${formData.hasConductedTrials === 'yes' ? 'Yes' : formData.hasConductedTrials === 'no' ? 'No' : formData.hasConductedTrials}${formData.hasConductedTrials === 'other' && formData.trialsOther ? ` - ${formData.trialsOther}` : ''}`
      },
      ...(formData.hasConductedTrials === 'yes'
        ? [
            {
              label: 'Feedback and Results from Trials *',
              value: formData.feedbackResults
            }
          ]
        : []),
      {
        label: 'Are you aiming for mass production? *',
        value: formData.aimingMassProduction === 'yes' ? 'Yes' : 'No'
      },
      ...(formData.aimingMassProduction === 'yes'
        ? [
            { label: 'First batch volume *', value: formData.firstBatchVolume },
            {
              label: 'Yearly production volume *',
              value: formData.yearlyProductionVolume
            }
          ]
        : []),
      {
        label: 'Do you require packaging? *',
        value: formData.requirePackaging
      },
      {
        label: 'What ongoing support do you need? *',
        value: formData.ongoingSupport
      }
    ]),

    // 6. Additional Information
    createSection('6. Additional Information', [
      { label: 'Technical Challenges *', value: formData.technicalChallenges },
      { label: 'Parallel Products *', value: formData.parallelProducts },
      { label: 'Background Work *', value: formData.backgroundWork },
      {
        label: 'Additional Files',
        value: formatMultipleDriveLinks(
          formData.driveLinks?.additional,
          'No additional drive link provided'
        )
      },
      {
        label: 'Funding Source *',
        value: `${getFundingDisplay(formData.fundingSource)}${formData.fundingSource === 'other' && formData.otherFunding ? ` - ${formData.otherFunding}` : ''}`
      }
    ]),

    // Disclaimer
    createSection('Disclaimer', [
      {
        label: 'Disclaimer Agreement',
        value: formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'
      }
    ])
  ];

  const content = sections.join('');

  return createBaseEmailTemplate(
    'Validation Form Submission Review',
    'TRL 7-8 - MVP Validation',
    content
  );
};

// PRODUCTION READY FORM EMAIL TEMPLATE
export const createProductionReadyFormEmail = (
  formData: ProductionReadyFormData
) => {
  const sections = [
    // 1. Project Information
    createSection('1. Project Information', [
      { label: 'Project Title / Name *', value: formData.projectTitle },
      {
        label: `Brief Overview 150 words only * (${wordCount(formData.briefOverview)}/150 words)`,
        value: formData.briefOverview
      },
      { label: 'Application / Use Case *', value: formData.applicationUseCase }
    ]),

    // 2. Team & Experience
    createSection('2. Team & Experience', [
      { label: 'Organization / Team Name *', value: formData.organizationName },
      {
        label: 'Experience Level *',
        value: getExperienceDisplay(formData.experience)
      },
      {
        label: 'Part of Larger Project *',
        value: formData.isPartOfLargerProject === 'yes' ? 'Yes' : 'No'
      },
      { label: 'Project Duration *', value: formData.projectDuration },
      { label: 'Project Domain *', value: formData.projectDomain || '' }
    ]),

    // 3. Production Support & Requirements
    createSection('3. Production Support & Requirements', [
      {
        label: 'What are the key areas of support you need? *',
        value:
          formData.supportAreas.length > 0
            ? `${formData.supportAreas.filter((s: any) => s !== 'Other').join(', ')}${formData.supportAreas.includes('Other') && formData.supportAreasOther ? `, Other: ${formData.supportAreasOther}` : ''}`
            : 'Not provided'
      },
      {
        label: 'What type of production are you targeting? (Single choice) *',
        value: getProductionTypeDisplay(formData.productionType)
      },
      {
        label: 'BOM Drive Link',
        value: formatMultipleDriveLinksPlain(
          formData.driveLinks?.bom,
          'No drive link provided'
        )
      },
      {
        label: 'Manufacturing Process Limitations *',
        value: formData.manufacturingLimitations
      },
      { label: 'Material Limitations *', value: formData.materialLimitations }
    ]),

    // 4. Supply Chain & Quality Control
    createSection('4. Supply Chain & Quality Control', [
      {
        label: 'Do you have existing suppliers? *',
        value:
          formData.hasExistingSuppliers === 'yes'
            ? 'Yes'
            : formData.hasExistingSuppliers === 'no'
              ? 'No'
              : formData.hasExistingSuppliers === 'partially'
                ? 'Partially'
                : 'Not provided'
      },
      {
        label: 'Do you need quality control processes? *',
        value: formData.needsQualityControl === 'yes' ? 'Yes' : 'No'
      },
      {
        label: 'What certification standards do you need to comply with? *',
        value: formData.certificationStandards
      },
      {
        label: 'Do you require environmental testing? *',
        value: formData.requiresEnvironmentalTesting === 'yes' ? 'Yes' : 'No'
      }
    ]),

    // 5. Additional Information
    createSection('5. Additional Information', [
      { label: 'Technical Challenges *', value: formData.technicalChallenges },
      { label: 'Parallel Products *', value: formData.parallelProducts },
      { label: 'Background Work *', value: formData.backgroundWork },
      {
        label: 'Additional Files Drive Link',
        value: formatMultipleDriveLinksPlain(
          formData.driveLinks?.additional,
          'No additional files shared'
        )
      },
      {
        label: 'Funding Source *',
        value: `${getFundingDisplay(formData.fundingSource)}${formData.fundingSource === 'other' && formData.otherFunding ? ` - ${formData.otherFunding}` : ''}`
      }
    ]),

    // Disclaimer
    createSection('Disclaimer', [
      {
        label: 'Disclaimer Agreement',
        value: formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'
      }
    ])
  ];

  const content = sections.join('');

  return createBaseEmailTemplate(
    'Production Ready Form Submission Review',
    'TRL 9 - Production Ready',
    content
  );
};
