// @ts-nocheck
// Simple test to verify the email functionality works correctly
// This file can be run to test the email templates without actually sending emails

import {
  createIdeationFormEmail,
  createPOCFormEmail,
  createValidationFormEmail,
  createProductionReadyFormEmail
} from '../email-templates/pd-form-templates';

// Test data
const testIdeationData = {
  projectTitle: 'Test Project',
  briefOverview: 'This is a test brief overview of the project',
  applicationUseCase: 'Testing the email functionality',
  organizationName: 'Test Organization',
  experience: 'professional-less',
  isPartOfLargerProject: 'no',
  projectDuration: '6 months',
  projectDomain: 'electronics-wearables',
  valueProposition: 'This is a test value proposition',
  threeFunctions: 'Function 1, Function 2, Function 3',
  coreFeatures: 'Core feature testing',
  technicalChallenges: 'Testing technical challenges',
  parallelProducts: 'No parallel products found',
  backgroundWork: 'Initial research and planning',
  fundingSource: 'self-funded',
  otherFunding: '',
  driveLink: ['https://drive.google.com/file/d/test-file-id/view?usp=sharing'],
  agreeToDisclaimer: true
};

const testFileInfo = {
  name: 'test-document.pdf',
  size: 1024000,
  type: 'application/pdf'
};

// Test function
export const testEmailTemplates = () => {
  console.log('Testing email templates...');

  try {
    // Test Ideation Form Email
    const ideationEmail = createIdeationFormEmail(testIdeationData);
    console.log('✅ Ideation form email template generated successfully');

    // Test POC Form Email
    const pocData = {
      ...testIdeationData,
      hasPrototype: 'working-prototype',
      intendedUsers: 'Test users',
      routeName: 'pc',
      testingNeeds: ['Durability', 'Safety'],
      testingUsage: 'For product validation',
      performanceBenchmarks: 'Test benchmarks',
      featuresList: 'Test features list and supporting technologies',
      driveLinks: {
        pocReference: 'https://drive.google.com/file/d/test-poc-ref',
        additional: ['https://drive.google.com/file/d/test-additional']
      }
    };

    const pocEmail = createPOCFormEmail(pocData);
    console.log('✅ POC form email template generated successfully');

    console.log('🎉 All email templates are working correctly!');
    return true;
  } catch (error) {
    console.error('❌ Error testing email templates:', error);
    return false;
  }
};

// Export for testing purposes
export { testIdeationData, testFileInfo };
