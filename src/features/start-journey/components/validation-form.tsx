// @ts-nocheck
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ArrowLeft,
  CheckCircle,
  Edit3,
  Copy,
  ExternalLink
} from 'lucide-react';
import { SingleDriveLink } from '@/components/single-drive-link';
import { MultipleDriveLinks } from '@/components/multiple-drive-links';
import { useRouter } from 'next/navigation';

interface ValidationFormData {
  projectTitle: string;
  briefOverview: string;
  applicationUseCase: string;
  organizationName: string;
  teamMembers?: string;
  experience: string;
  isPartOfLargerProject: string;
  projectDuration: string;
  projectDomain: string;
  hasValidatedMVP: string;
  validatedMVPOther: string;
  servicesRequired: string[];
  servicesRequiredOther: string;
  expectedDeliverables: string;
  hasConductedTrials: string;
  trialsOther: string;
  feedbackResults: string;
  aimingMassProduction: string;
  firstBatchVolume: string;
  yearlyProductionVolume: string;
  requirePackaging: string;
  ongoingSupport: string;
  technicalChallenges: string;
  parallelProducts: string;
  backgroundWork: string;
  fundingSource: string;
  otherFunding: string;
  agreeToDisclaimer: boolean;
  driveLinks?: {
    mvpReference?: string[];
    additional?: string[];
  };
}

interface ValidationFormProps {
  onBack: () => void;
  onSubmit: (data: ValidationFormData) => void;
}

export default function ValidationForm({
  onBack,
  onSubmit
}: ValidationFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [formData, setFormData] = useState<ValidationFormData>({
    projectTitle: '',
    briefOverview: '',
    applicationUseCase: '',
    organizationName: '',
    teamMembers: '',
    experience: '',
    isPartOfLargerProject: '',
    projectDuration: '',
    projectDomain: '',
    hasValidatedMVP: '',
    validatedMVPOther: '',
    servicesRequired: [],
    servicesRequiredOther: '',
    expectedDeliverables: '',
    hasConductedTrials: '',
    trialsOther: '',
    feedbackResults: '',
    aimingMassProduction: '',
    firstBatchVolume: '',
    yearlyProductionVolume: '',
    requirePackaging: '',
    ongoingSupport: '',
    technicalChallenges: '',
    parallelProducts: '',
    backgroundWork: '',
    fundingSource: '',
    otherFunding: '',
    agreeToDisclaimer: false
  });

  const [driveLinks, setDriveLinks] = useState<{
    mvpReference: string[];
    additional: string[];
  }>({
    mvpReference: [],
    additional: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Basic validation
  const isFormValid = () => {
    return (
      formData.projectTitle.trim() !== '' &&
      formData.briefOverview.trim() !== '' &&
      formData.applicationUseCase.trim() !== '' &&
      formData.organizationName.trim() !== '' &&
      formData.experience !== '' &&
      formData.isPartOfLargerProject !== '' &&
      formData.projectDuration.trim() !== '' &&
      formData.projectDomain !== '' &&
      formData.hasValidatedMVP !== '' &&
      formData.servicesRequired.length > 0 &&
      formData.expectedDeliverables.trim() !== '' &&
      formData.hasConductedTrials !== '' &&
      (formData.hasConductedTrials !== 'yes' ||
        formData.feedbackResults.trim() !== '') &&
      formData.aimingMassProduction !== '' &&
      (formData.aimingMassProduction !== 'yes' ||
        formData.firstBatchVolume.trim() !== '') &&
      (formData.aimingMassProduction !== 'yes' ||
        formData.yearlyProductionVolume.trim() !== '') &&
      formData.requirePackaging !== '' &&
      formData.ongoingSupport.trim() !== '' &&
      formData.technicalChallenges.trim() !== '' &&
      formData.parallelProducts.trim() !== '' &&
      formData.backgroundWork.trim() !== '' &&
      formData.fundingSource !== '' &&
      formData.agreeToDisclaimer
    );
  };

  const handleInputChange = (
    field: keyof ValidationFormData,
    value: string | boolean | string[]
  ) => {
    setFormData((prev: ValidationFormData) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid()) {
      // Move to review step instead of immediate submission
      setCurrentStep('review');
    }
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Send email with form data and drive links
      const { sendPDFormEmailViaAPI } = await import(
        '@/lib/utils/pd-form-email-utils'
      );

      // Prepare form data with drive links
      const formDataWithDriveLinks = {
        ...formData,
        driveLinks
      };

      // Send email
      await sendPDFormEmailViaAPI('validation', formDataWithDriveLinks);

      console.log('Validation form email sent successfully');
      setShowAcknowledgment(true);
    } catch (error) {
      console.error('Failed to send validation form email:', error);
      // Still show acknowledgment but log the error
      alert(
        'Form submitted successfully, but there was an issue sending the email notification.'
      );
      setShowAcknowledgment(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcknowledgmentClose = () => {
    setShowAcknowledgment(false);
    onSubmit({ ...formData, driveLinks });
    router.push('/dashboard/user-dashboard');
  };

  // Acknowledgment Popup Component
  const AcknowledgmentPopup = () => (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-background mx-4 w-full max-w-lg rounded-lg border p-6 shadow-lg'>
        <div className='mb-6 text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30'>
            <CheckCircle className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='text-foreground mb-2 text-xl font-semibold'>
            Application Submitted Successfully!
          </h2>
          <p className='text-muted-foreground text-sm'>
            Your validation application has been submitted. We&apos;ll review
            your application and get back to you soon.
          </p>
        </div>

        <div className='bg-muted/50 mb-6 space-y-3 rounded-lg p-4'>
          <h3 className='text-foreground font-medium'>What happens next?</h3>
          <ul className='text-muted-foreground space-y-2 text-sm'>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>
                You will receive an email notification with the review status
              </span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>Track your application status in your Dashboard</span>
            </li>
          </ul>
        </div>

        <Button
          onClick={handleAcknowledgmentClose}
          className='w-full bg-red-600 hover:bg-red-700'
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  );

  const handleBackToEdit = () => {
    setCurrentStep('form');
  };

  const wordCount = (text: string) =>
    text
      .trim()
      .split(/\s+/)
      .filter((word: any) => word.length > 0).length;

  const servicesOptions = [
    'Electronics and PCB',
    'Product Design and DFM',
    'Tooling & Large Scale Production',
    'Fabrication and Manufacturing'
  ];

  // Helper functions for display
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

  // Review Component maintaining exact question order
  const ReviewPage = () => (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Header */}
      <div className='mb-6 flex items-center space-x-4'>
        <Button
          variant='outline'
          size='sm'
          onClick={handleBackToEdit}
          aria-label='Back to edit'
          className='h-8 w-8 p-0'
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold'>Review Your MVP Submission</h1>
          <p className='text-muted-foreground'>
            Please review your answers before final submission
          </p>
        </div>
      </div>

      <div className='space-y-6'>
        {/* 1. Project Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Project Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Title / Name *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectTitle || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Brief Overview (150 words only) * (
                  {wordCount(formData.briefOverview)}/150 words)
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.briefOverview || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Application / Use Case *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.applicationUseCase || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Team & Experience Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Team & Experience</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Organization / Team Name
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.organizationName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Number of Team Members
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.teamMembers || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Experience related to this project *
                </Label>
                <p className='mt-1 text-sm'>
                  {getExperienceDisplay(formData.experience) || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Is this part of a larger ongoing project? *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.isPartOfLargerProject
                    ? formData.isPartOfLargerProject === 'yes'
                      ? 'Yes'
                      : 'No'
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  How long have you been working on this project?
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDuration || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Domain/Industry:
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDomain || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. MVP Validation & Files Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>MVP Validation & Files</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Have you defined a validated MVP to move to production ready
                  prototype
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.hasValidatedMVP === 'yes'
                    ? 'Yes'
                    : formData.hasValidatedMVP === 'no'
                      ? 'No'
                      : formData.hasValidatedMVP === 'other'
                        ? `Other: ${formData.validatedMVPOther}`
                        : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  MVP Reference Files
                </Label>
                <div className='mt-1 space-y-2'>
                  {driveLinks.mvpReference &&
                  driveLinks.mvpReference.length > 0 ? (
                    driveLinks.mvpReference.map((link, index) => (
                      <Button
                        key={index}
                        variant='outline'
                        size='sm'
                        asChild
                        className='h-auto justify-start p-2 text-left'
                      >
                        <a
                          href={link}
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          <ExternalLink className='mr-2 h-3 w-3' />
                          <span className='truncate'>{link}</span>
                        </a>
                      </Button>
                    ))
                  ) : (
                    <p className='text-muted-foreground text-sm'>
                      No drive link provided
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Services and Support Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Services and Support</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  What are the services / support required:
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.servicesRequired.length > 0
                    ? formData.servicesRequired
                        .map((service, index) => {
                          if (
                            service === 'Other' &&
                            formData.servicesRequiredOther
                          ) {
                            return `Other: ${formData.servicesRequiredOther}`;
                          }
                          return service;
                        })
                        .join(', ')
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Provide a brief of expected deliverables from the above chosen
                  services
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.expectedDeliverables || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 5. Testing and Production Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Testing and Production</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Have you already conducted trials or testing? (Yes/No)
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.hasConductedTrials === 'yes'
                    ? 'Yes'
                    : formData.hasConductedTrials === 'no'
                      ? 'No'
                      : formData.hasConductedTrials === 'other'
                        ? `Other: ${formData.trialsOther}`
                        : 'Not provided'}
                </p>
              </div>
              {formData.hasConductedTrials === 'yes' && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    If yes, what feedback or test results need to be addressed
                    in the next iteration?
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {formData.feedbackResults || 'Not provided'}
                  </p>
                </div>
              )}
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Are you aiming to get the product ready for mass production
                  after this stage? (Yes/No)
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.aimingMassProduction === 'yes'
                    ? 'Yes'
                    : formData.aimingMassProduction === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
              {formData.aimingMassProduction === 'yes' && (
                <>
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      If yes, What volume are you looking to make for your first
                      batch?
                    </Label>
                    <p className='mt-1 text-sm'>
                      {formData.firstBatchVolume || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      If yes, what is your estimated average yearly production
                      volume
                    </Label>
                    <p className='mt-1 text-sm'>
                      {formData.yearlyProductionVolume || 'Not provided'}
                    </p>
                  </div>
                </>
              )}
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you require packaging design and development? (Yes/No)
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.requirePackaging === 'yes'
                    ? 'Yes'
                    : formData.requirePackaging === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you want ongoing technical support after launch? (Yes/No)
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.ongoingSupport === 'yes'
                    ? 'Yes'
                    : formData.ongoingSupport === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 6. Additional Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Additional Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Any technical challenges you foresee?
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.technicalChallenges || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Have you encountered any parallel product that your idea is
                  also solving?
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.parallelProducts || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  What has been your background work towards this project so
                  far?
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.backgroundWork || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Additional Files
                </Label>
                <div className='mt-1 space-y-2'>
                  {driveLinks.additional && driveLinks.additional.length > 0 ? (
                    driveLinks.additional.map((link, index) => (
                      <Button
                        key={index}
                        variant='outline'
                        size='sm'
                        asChild
                        className='h-auto justify-start p-2 text-left'
                      >
                        <a
                          href={link}
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          <ExternalLink className='mr-2 h-3 w-3' />
                          <span className='truncate'>{link}</span>
                        </a>
                      </Button>
                    ))
                  ) : (
                    <p className='text-muted-foreground text-sm'>
                      No drive links provided
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Funding source: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.fundingSource
                    ? getFundingDisplay(formData.fundingSource)
                    : 'Not provided'}
                  {formData.fundingSource === 'other' &&
                    formData.otherFunding &&
                    ` - ${formData.otherFunding}`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Disclaimer Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Disclaimer Agreement</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Disclaimer Agreement
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.agreeToDisclaimer ? '✅ Agreed' : '❌ Not agreed'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className='flex justify-end space-x-4 pt-6'>
          <Button variant='outline' onClick={onBack}>
            Cancel
          </Button>
          <Button
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            size='lg'
            className='flex items-center space-x-2 bg-red-600 hover:bg-red-700'
          >
            <CheckCircle className='h-4 w-4' />
            <span>
              {isSubmitting ? 'Submitting...' : 'Submit Final MVP Application'}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {showAcknowledgment && <AcknowledgmentPopup />}
      {currentStep === 'review' ? (
        <ReviewPage />
      ) : (
        <div className='mx-auto max-w-4xl space-y-6'>
          {/* Header */}
          <div className='mb-6 flex items-center space-x-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={onBack}
              className='flex items-center justify-center p-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <h1 className='text-3xl font-bold'>Validated MVP Form</h1>
              <p className='text-muted-foreground'>
                TRL 7-8 - Technology demonstrated in operational environment
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Project Title */}
                <div className='space-y-2'>
                  <Label htmlFor='projectTitle'>Project Title / Name *</Label>
                  <Input
                    id='projectTitle'
                    value={formData.projectTitle}
                    onChange={(e) =>
                      handleInputChange('projectTitle', e.target.value)
                    }
                    placeholder='Enter your project title'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
                </div>

                {/* Brief Overview */}
                <div className='space-y-2'>
                  <Label htmlFor='briefOverview'>
                    Brief Overview 150 words only *
                    <span className='text-muted-foreground ml-2 text-sm'>
                      ({wordCount(formData.briefOverview)}/150 words)
                    </span>
                  </Label>
                  <Textarea
                    id='briefOverview'
                    value={formData.briefOverview}
                    onChange={(e) =>
                      handleInputChange('briefOverview', e.target.value)
                    }
                    placeholder='Please describe your idea in your own words'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Application / Use Case */}
                <div className='space-y-2'>
                  <Label htmlFor='applicationUseCase'>
                    Application / Use Case *
                  </Label>
                  <Textarea
                    id='applicationUseCase'
                    value={formData.applicationUseCase}
                    onChange={(e) =>
                      handleInputChange('applicationUseCase', e.target.value)
                    }
                    placeholder='What problem does your idea solve, and who benefits from it?'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Team & Experience</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Organization/Team Name */}
                <div className='space-y-2'>
                  <Label htmlFor='organizationName'>
                    Organization / Team Name *
                  </Label>
                  <Input
                    id='organizationName'
                    value={formData.organizationName}
                    onChange={(e) =>
                      handleInputChange('organizationName', e.target.value)
                    }
                    placeholder='Enter organization or team name'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
                </div>

                {/* Number of Team Members */}
                <div className='space-y-2'>
                  <Label htmlFor='teamMembers'>Number of Team Members</Label>
                  <Input
                    id='teamMembers'
                    value={formData.teamMembers || ''}
                    onChange={(e) =>
                      handleInputChange('teamMembers', e.target.value)
                    }
                    placeholder='Enter number of team members (optional)'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    type='number'
                    min='1'
                  />
                </div>

                {/* Experience Level */}
                <div className='space-y-3'>
                  <Label>Experience related to this project *</Label>
                  <RadioGroup
                    value={formData.experience}
                    onValueChange={(value) =>
                      handleInputChange('experience', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='beginner' id='beginner' />
                      <Label htmlFor='beginner'>Beginner / Hobbyist</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='student' id='student' />
                      <Label htmlFor='student'>Student</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem
                        value='professional-less'
                        id='professional-less'
                      />
                      <Label htmlFor='professional-less'>
                        Professional (less than 5 years)
                      </Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem
                        value='professional-more'
                        id='professional-more'
                      />
                      <Label htmlFor='professional-more'>
                        Professional (5+ years)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Part of Larger Project */}
                <div className='space-y-3'>
                  <Label>Is this part of a larger ongoing project? *</Label>
                  <RadioGroup
                    value={formData.isPartOfLargerProject}
                    onValueChange={(value) =>
                      handleInputChange('isPartOfLargerProject', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='larger-yes' />
                      <Label htmlFor='larger-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='larger-no' />
                      <Label htmlFor='larger-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Project Duration */}
                <div className='space-y-2'>
                  <Label htmlFor='projectDuration'>
                    How long have you been working on this project? *
                  </Label>
                  <Input
                    id='projectDuration'
                    value={formData.projectDuration}
                    onChange={(e) =>
                      handleInputChange('projectDuration', e.target.value)
                    }
                    placeholder='e.g., 6 months, 1 year, just started'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
                </div>

                {/* Project Domain */}
                <div className='space-y-2'>
                  <Label htmlFor='projectDomain'>
                    Project Domain/industry:
                  </Label>
                  <Select
                    value={formData.projectDomain}
                    onValueChange={(value) =>
                      handleInputChange('projectDomain', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select project domain' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='agriculture'>Agriculture</SelectItem>
                      <SelectItem value='aquaculture'>Aquaculture</SelectItem>
                      <SelectItem value='animal-husbandry'>
                        Animal Husbandry
                      </SelectItem>
                      <SelectItem value='assistive-technology'>
                        Assistive Technology
                      </SelectItem>
                      <SelectItem value='automotive-auto-components'>
                        Automotive & Auto Components
                      </SelectItem>
                      <SelectItem value='aviation'>Aviation</SelectItem>
                      <SelectItem value='aerospace'>Aerospace</SelectItem>
                      <SelectItem value='biotechnology'>
                        Biotechnology
                      </SelectItem>
                      <SelectItem value='chemicals'>Chemicals</SelectItem>
                      <SelectItem value='construction-infrastructure'>
                        Construction & Infrastructure
                      </SelectItem>
                      <SelectItem value='defence'>Defence</SelectItem>
                      <SelectItem value='drones-unmanned-vehicles'>
                        Drones & Unmanned Vehicles
                      </SelectItem>
                      <SelectItem value='education'>Education</SelectItem>
                      <SelectItem value='electronics-wearables'>
                        Electronics & Wearables
                      </SelectItem>
                      <SelectItem value='energy-power'>
                        Energy and Power
                      </SelectItem>
                      <SelectItem value='food-processing-dairy'>
                        Food Processing & Dairy
                      </SelectItem>
                      <SelectItem value='furniture-consumer-products'>
                        Furniture & Consumer Products
                      </SelectItem>
                      <SelectItem value='handicrafts-traditional-crafts'>
                        Handicrafts and Traditional Crafts
                      </SelectItem>
                      <SelectItem value='healthcare-medical-devices'>
                        Healthcare and Medical Devices
                      </SelectItem>
                      <SelectItem value='leather-footwear'>
                        Leather & Footwear
                      </SelectItem>
                      <SelectItem value='manufacturing-special-purpose-machines'>
                        Manufacturing & Special Purpose Machines
                      </SelectItem>
                      <SelectItem value='oil-gas-mining'>
                        Oil & Gas / Mining
                      </SelectItem>
                      <SelectItem value='paper-packaging'>
                        Paper & Packaging
                      </SelectItem>
                      <SelectItem value='social-innovation'>
                        Social Innovation
                      </SelectItem>
                      <SelectItem value='sr-faculty-hod-sfdp'>
                        Sr Faculty & HOD (SFDP)
                      </SelectItem>
                      <SelectItem value='textiles'>Textiles</SelectItem>
                      <SelectItem value='tourism'>Tourism</SelectItem>
                      <SelectItem value='others'>Others</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>MVP Validation & Files</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Validated MVP */}
                <div className='space-y-3'>
                  <Label>
                    Have you defined a validated MVP to move to production ready
                    prototype
                  </Label>
                  <RadioGroup
                    value={formData.hasValidatedMVP}
                    onValueChange={(value) =>
                      handleInputChange('hasValidatedMVP', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='mvp-yes' />
                      <Label htmlFor='mvp-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='mvp-no' />
                      <Label htmlFor='mvp-no'>No</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='other' id='mvp-other' />
                      <Label htmlFor='mvp-other'>Other:</Label>
                    </div>
                  </RadioGroup>
                  {formData.hasValidatedMVP === 'other' && (
                    <Input
                      value={formData.validatedMVPOther}
                      onChange={(e) =>
                        handleInputChange('validatedMVPOther', e.target.value)
                      }
                      placeholder='Please specify'
                    />
                  )}
                </div>

                {/* Reference Files Drive Link */}
                <div className='space-y-2'>
                  <MultipleDriveLinks
                    id='mvpReference'
                    label='Please provide the reference drive link validating your Minimum Viable Product'
                    value={driveLinks.mvpReference || []}
                    onChange={(value) =>
                      setDriveLinks((prev) => ({
                        ...prev,
                        mvpReference: value
                      }))
                    }
                    placeholder='Enter Google Drive link for MVP reference files'
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Services and Support</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Services Required */}
                <div className='space-y-3'>
                  <Label>What are the services / support required: *</Label>
                  <div className='space-y-2'>
                    {servicesOptions.map((service: any) => (
                      <div
                        key={service}
                        className='flex items-center space-x-2'
                      >
                        <Checkbox
                          id={`services-${service}`}
                          checked={formData.servicesRequired.includes(service)}
                          onCheckedChange={(checked) => {
                            const updatedServices = checked
                              ? [...formData.servicesRequired, service]
                              : formData.servicesRequired.filter(
                                  (s) => s !== service
                                );
                            handleInputChange(
                              'servicesRequired',
                              updatedServices
                            );
                          }}
                        />
                        <Label htmlFor={`services-${service}`}>{service}</Label>
                      </div>
                    ))}
                    <div className='flex items-center space-x-2'>
                      <Checkbox
                        id='services-other'
                        checked={formData.servicesRequired.includes('Other')}
                        onCheckedChange={(checked) => {
                          const updatedServices = checked
                            ? [...formData.servicesRequired, 'Other']
                            : formData.servicesRequired.filter(
                                (s) => s !== 'Other'
                              );
                          handleInputChange(
                            'servicesRequired',
                            updatedServices
                          );
                        }}
                      />
                      <Label htmlFor='services-other'>Other</Label>
                    </div>
                  </div>
                  {formData.servicesRequired.includes('Other') && (
                    <Input
                      value={formData.servicesRequiredOther}
                      onChange={(e) =>
                        handleInputChange(
                          'servicesRequiredOther',
                          e.target.value
                        )
                      }
                      placeholder='Please specify other services'
                      required
                    />
                  )}
                </div>

                {/* Expected Deliverables */}
                <div className='space-y-2'>
                  <Label htmlFor='expectedDeliverables'>
                    Provide a brief of expected deliverables from the above
                    chosen services *
                  </Label>
                  <Textarea
                    id='expectedDeliverables'
                    value={formData.expectedDeliverables}
                    onChange={(e) =>
                      handleInputChange('expectedDeliverables', e.target.value)
                    }
                    placeholder='Describe the expected deliverables'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Testing and Production</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Conducted Trials */}
                <div className='space-y-3'>
                  <Label>
                    Have you already conducted trials or testing? (Yes/No)
                  </Label>
                  <RadioGroup
                    value={formData.hasConductedTrials}
                    onValueChange={(value) =>
                      handleInputChange('hasConductedTrials', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='trials-yes' />
                      <Label htmlFor='trials-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='trials-no' />
                      <Label htmlFor='trials-no'>No</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='other' id='trials-other' />
                      <Label htmlFor='trials-other'>Other:</Label>
                    </div>
                  </RadioGroup>
                  {formData.hasConductedTrials === 'other' && (
                    <Input
                      value={formData.trialsOther}
                      onChange={(e) =>
                        handleInputChange('trialsOther', e.target.value)
                      }
                      placeholder='Please specify'
                    />
                  )}
                </div>

                {/* Feedback Results */}
                {formData.hasConductedTrials === 'yes' && (
                  <div className='space-y-2'>
                    <Label htmlFor='feedbackResults'>
                      If yes, what feedback or test results need to be addressed
                      in the next iteration? (Long text) *
                    </Label>
                    <Textarea
                      id='feedbackResults'
                      value={formData.feedbackResults}
                      onChange={(e) =>
                        handleInputChange('feedbackResults', e.target.value)
                      }
                      placeholder='Provide detailed feedback and test results'
                      className='placeholder:text-muted-foreground/50 placeholder:italic'
                      rows={4}
                      required
                    />
                  </div>
                )}

                {/* Mass Production */}
                <div className='space-y-3'>
                  <Label>
                    Are you aiming to get the product ready for mass production
                    after this stage? (Yes/No)
                  </Label>
                  <RadioGroup
                    value={formData.aimingMassProduction}
                    onValueChange={(value) =>
                      handleInputChange('aimingMassProduction', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='mass-prod-yes' />
                      <Label htmlFor='mass-prod-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='mass-prod-no' />
                      <Label htmlFor='mass-prod-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* First Batch Volume */}
                {formData.aimingMassProduction === 'yes' && (
                  <div className='space-y-2'>
                    <Label htmlFor='firstBatchVolume'>
                      if yes, What volume are you looking to make for your first
                      batch ? *
                    </Label>
                    <Input
                      id='firstBatchVolume'
                      value={formData.firstBatchVolume}
                      onChange={(e) =>
                        handleInputChange('firstBatchVolume', e.target.value)
                      }
                      placeholder='Enter first batch volume'
                      className='placeholder:text-muted-foreground/50 placeholder:italic'
                      required
                    />
                  </div>
                )}

                {/* Yearly Production Volume */}
                {formData.aimingMassProduction === 'yes' && (
                  <div className='space-y-2'>
                    <Label htmlFor='yearlyProductionVolume'>
                      if yes, what is your estimated average yearly production
                      volume *
                    </Label>
                    <Input
                      id='yearlyProductionVolume'
                      value={formData.yearlyProductionVolume}
                      onChange={(e) =>
                        handleInputChange(
                          'yearlyProductionVolume',
                          e.target.value
                        )
                      }
                      placeholder='Enter yearly production volume'
                      className='placeholder:text-muted-foreground/50 placeholder:italic'
                      required
                    />
                  </div>
                )}

                {/* Packaging Design */}
                <div className='space-y-3'>
                  <Label>
                    Do you require packaging design and development? (Yes/No)
                  </Label>
                  <RadioGroup
                    value={formData.requirePackaging}
                    onValueChange={(value) =>
                      handleInputChange('requirePackaging', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='packaging-yes' />
                      <Label htmlFor='packaging-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='packaging-no' />
                      <Label htmlFor='packaging-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Ongoing Support */}
                <div className='space-y-3'>
                  <Label>
                    Do you want ongoing technical support after launch? (Yes/No)
                  </Label>
                  <RadioGroup
                    value={formData.ongoingSupport}
                    onValueChange={(value) =>
                      handleInputChange('ongoingSupport', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='support-yes' />
                      <Label htmlFor='support-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='support-no' />
                      <Label htmlFor='support-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Technical Challenges */}
                <div className='space-y-2'>
                  <Label htmlFor='technicalChallenges'>
                    Any technical challenges you foresee?/ (Long text) *
                  </Label>
                  <Textarea
                    id='technicalChallenges'
                    value={formData.technicalChallenges}
                    onChange={(e) =>
                      handleInputChange('technicalChallenges', e.target.value)
                    }
                    placeholder='Describe any technical challenges you anticipate'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Parallel Products */}
                <div className='space-y-2'>
                  <Label htmlFor='parallelProducts'>
                    Have you encountered any parallel product that your idea is
                    also solving? *
                  </Label>
                  <Textarea
                    id='parallelProducts'
                    value={formData.parallelProducts}
                    onChange={(e) =>
                      handleInputChange('parallelProducts', e.target.value)
                    }
                    placeholder='Describe any similar products or solutions'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>

                {/* Background Work */}
                <div className='space-y-2'>
                  <Label htmlFor='backgroundWork'>
                    What has been your background work towards this project so
                    far? *
                  </Label>
                  <Textarea
                    id='backgroundWork'
                    value={formData.backgroundWork}
                    onChange={(e) =>
                      handleInputChange('backgroundWork', e.target.value)
                    }
                    placeholder='Describe your background work and progress'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Additional Files Drive Link */}
                <div className='space-y-2'>
                  <MultipleDriveLinks
                    id='additional'
                    label='Do you wish to share any additional files via drive link?'
                    value={driveLinks.additional || []}
                    onChange={(value) =>
                      setDriveLinks((prev) => ({ ...prev, additional: value }))
                    }
                    placeholder='Enter Google Drive link for additional files (optional)'
                    description='Provide a Google Drive link to any additional files (optional).'
                  />
                </div>

                {/* Funding Source */}
                <div className='space-y-3'>
                  <Label>Funding source: *</Label>
                  <RadioGroup
                    value={formData.fundingSource}
                    onValueChange={(value) =>
                      handleInputChange('fundingSource', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='self-funded' id='self-funded' />
                      <Label htmlFor='self-funded'>Self-funded</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='investors' id='investors' />
                      <Label htmlFor='investors'>Investors</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='grants' id='grants' />
                      <Label htmlFor='grants'>Grants</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='other' id='funding-other' />
                      <Label htmlFor='funding-other'>Other:</Label>
                    </div>
                  </RadioGroup>
                  {formData.fundingSource === 'other' && (
                    <Input
                      value={formData.otherFunding}
                      onChange={(e) =>
                        handleInputChange('otherFunding', e.target.value)
                      }
                      placeholder='Please specify funding source'
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Disclaimer</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='bg-muted rounded-lg p-4'>
                  <p className='text-muted-foreground text-sm leading-relaxed'>
                    The deliverables provided at this stage—research
                    documentation, product requirement definitions, and
                    architectural diagrams—are intended solely to help define
                    and structure your project requirements. These outputs do
                    not represent a finalized product but serve as a foundation
                    to assess feasibility and enable progression to the next
                    stage. By engaging with this process, you acknowledge that
                    the current scope is limited to these preparatory
                    deliverables for product development.
                  </p>
                </div>
                <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='disclaimer'
                    checked={formData.agreeToDisclaimer}
                    onCheckedChange={(checked) =>
                      handleInputChange('agreeToDisclaimer', !!checked)
                    }
                  />
                  <Label htmlFor='disclaimer' className='text-sm'>
                    I agree to the disclaimer above *
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className='flex justify-end space-x-4'>
              <Button type='button' variant='outline' onClick={onBack}>
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={!isFormValid()}
                className='bg-red-600 hover:bg-red-700'
              >
                Submit Validation Form
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
