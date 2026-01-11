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

interface ProductionReadyFormData {
  projectTitle: string;
  briefOverview: string;
  applicationUseCase: string;
  organizationName: string;
  teamMembers?: string;
  experience: string;
  isPartOfLargerProject: string;
  projectDuration: string;
  projectDomain: string;
  supportAreas: string[];
  supportAreasOther: string;
  productionType: string;
  manufacturingLimitations: string;
  materialLimitations: string;
  hasExistingSuppliers: string;
  needsQualityControl: string;
  certificationStandards: string;
  requiresEnvironmentalTesting: string;
  technicalChallenges: string;
  parallelProducts: string;
  backgroundWork: string;
  fundingSource: string;
  otherFunding: string;
  agreeToDisclaimer: boolean;
  driveLinks?: {
    bom?: string[];
    additional?: string[];
  };
}

interface ProductionReadyFormProps {
  onBack: () => void;
  onSubmit: (data: ProductionReadyFormData) => void;
}

export default function ProductionReadyForm({
  onBack,
  onSubmit
}: ProductionReadyFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [formData, setFormData] = useState<ProductionReadyFormData>({
    projectTitle: '',
    briefOverview: '',
    applicationUseCase: '',
    organizationName: '',
    teamMembers: '',
    experience: '',
    isPartOfLargerProject: '',
    projectDuration: '',
    projectDomain: '',
    supportAreas: [],
    supportAreasOther: '',
    productionType: '',
    manufacturingLimitations: '',
    materialLimitations: '',
    hasExistingSuppliers: '',
    needsQualityControl: '',
    certificationStandards: '',
    requiresEnvironmentalTesting: '',
    technicalChallenges: '',
    parallelProducts: '',
    backgroundWork: '',
    fundingSource: '',
    otherFunding: '',
    agreeToDisclaimer: false
  });

  const [driveLinks, setDriveLinks] = useState<{
    bom: string[];
    additional: string[];
  }>({
    bom: [],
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
      formData.supportAreas.length > 0 &&
      (formData.supportAreas.includes('Other')
        ? formData.supportAreasOther.trim() !== ''
        : true) &&
      formData.productionType !== '' &&
      formData.manufacturingLimitations.trim() !== '' &&
      formData.materialLimitations.trim() !== '' &&
      driveLinks.bom.length > 0 &&
      formData.hasExistingSuppliers !== '' &&
      formData.needsQualityControl !== '' &&
      formData.certificationStandards.trim() !== '' &&
      formData.requiresEnvironmentalTesting !== '' &&
      formData.technicalChallenges.trim() !== '' &&
      formData.parallelProducts.trim() !== '' &&
      formData.backgroundWork.trim() !== '' &&
      formData.fundingSource !== '' &&
      (formData.fundingSource === 'other'
        ? formData.otherFunding.trim() !== ''
        : true) &&
      formData.agreeToDisclaimer
    );
  };

  const handleInputChange = (
    field: keyof ProductionReadyFormData,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSupportAreasChange = (area: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      supportAreas: checked
        ? [...prev.supportAreas, area]
        : prev.supportAreas.filter((s: any) => s !== area)
    }));
  };

  const handleDriveLinkChange = (
    field: 'bom' | 'additional',
    value: string[]
  ) => {
    setDriveLinks((prev) => ({ ...prev, [field]: value }));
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

      // Include drive links in form data
      const formDataWithLinks = { ...formData, driveLinks };

      // Send email
      await sendPDFormEmailViaAPI('production-ready', formDataWithLinks);

      console.log('Production Ready form email sent successfully');
      setShowAcknowledgment(true);
    } catch (error) {
      console.error('Failed to send Production Ready form email:', error);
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
    // Include driveLinks in the submission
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
            Your production ready application has been submitted. We&apos;ll
            review your application and get back to you soon.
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

  const supportAreasOptions = [
    'Electronics and PCB',
    'Product Design and DFM',
    'Tooling & Large Scale Production',
    'Fabrication and Manufacturing',
    'Compliance & Testing',
    'Production line setup',
    'Process optimisation',
    'Supplier sourcing & qualification',
    'Industry 4.0 /5.0 upgradation',
    'digital twin development',
    'put in large scale production'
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

  const getProductionTypeDisplay = (value: string) => {
    const typeMap: Record<string, string> = {
      job: 'Job',
      batch: 'Batch',
      mass: 'Mass'
    };
    return typeMap[value] || value;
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
          <h1 className='text-3xl font-bold'>
            Review Your Production Ready Submission
          </h1>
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
                  Brief Overview 150 words only * (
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
                  How long have you been working on this project? *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDuration || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Domain/Industry: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDomain || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. Production Support & Requirements Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Production Support & Requirements</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  what are the key areas of support you need; *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.supportAreas.length > 0 ? (
                    <>
                      {formData.supportAreas
                        .filter((s: any) => s !== 'Other')
                        .join(', ')}
                      {formData.supportAreas.includes('Other') &&
                        formData.supportAreasOther &&
                        `, Other: ${formData.supportAreasOther}`}
                    </>
                  ) : (
                    'Not provided'
                  )}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  What type of production are you targeting? (Single choice) *
                </Label>
                <p className='mt-1 text-sm'>
                  {getProductionTypeDisplay(formData.productionType) ||
                    'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you have any limitations on manufacturing methods? *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.manufacturingLimitations || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you have any limitations on materials *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.materialLimitations || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  BOM Drive Link
                </Label>
                <div className='mt-1 space-y-2'>
                  {driveLinks.bom && driveLinks.bom.length > 0 ? (
                    driveLinks.bom.map((link, index) => (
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
                      No BOM drive links provided
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Supply Chain & Quality Control Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Supply Chain & Quality Control</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you have existing suppliers for key components and
                  materials? (Yes/No) *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.hasExistingSuppliers === 'yes'
                    ? 'Yes'
                    : formData.hasExistingSuppliers === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you need a quality control plan for production? (Yes/No) *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.needsQualityControl === 'yes'
                    ? 'Yes'
                    : formData.needsQualityControl === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Are there specific industry certifications or compliance
                  standards your product must meet? (Short text) *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.certificationStandards || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Will you require environmental testing, batch testing or
                  pre-shipment, Quality control frame work? (Yes/No) *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.requiresEnvironmentalTesting === 'yes'
                    ? 'Yes'
                    : formData.requiresEnvironmentalTesting === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 5. Additional Information Review */}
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
                  Any technical challenges you foresee?/ (Long text) *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.technicalChallenges || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Have you encountered any parallel product that your idea is
                  also solving? *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.parallelProducts || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  What has been your background work towards this project so
                  far? *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.backgroundWork || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Additional Files Drive Link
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
                      No additional drive links shared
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
              {isSubmitting
                ? 'Submitting...'
                : 'Submit Final Production Ready Application'}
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
              <h1 className='text-3xl font-bold'>
                Production Ready Prototype Form
              </h1>
              <p className='text-muted-foreground'>
                TRL 9-10 - Technology proven in operational environment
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
                    Project Domain/industry: *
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
                <CardTitle>Production Support & Requirements</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Support Areas */}
                <div className='space-y-3'>
                  <Label>what are the key areas of support you need; *</Label>
                  <div className='space-y-2'>
                    {supportAreasOptions.map((area: any) => (
                      <div key={area} className='flex items-center space-x-2'>
                        <Checkbox
                          id={`support-${area}`}
                          checked={formData.supportAreas.includes(area)}
                          onCheckedChange={(checked) =>
                            handleSupportAreasChange(area, !!checked)
                          }
                        />
                        <Label htmlFor={`support-${area}`}>{area}</Label>
                      </div>
                    ))}
                    <div className='flex items-center space-x-2'>
                      <Checkbox
                        id='support-other'
                        checked={formData.supportAreas.includes('Other')}
                        onCheckedChange={(checked) =>
                          handleSupportAreasChange('Other', !!checked)
                        }
                      />
                      <Label htmlFor='support-other'>Other</Label>
                    </div>
                  </div>
                  {formData.supportAreas.includes('Other') && (
                    <Input
                      value={formData.supportAreasOther}
                      onChange={(e) =>
                        handleInputChange('supportAreasOther', e.target.value)
                      }
                      placeholder='Please specify other support areas'
                    />
                  )}
                </div>

                {/* Production Type */}
                <div className='space-y-3'>
                  <Label>
                    What type of production are you targeting? (Single choice) *
                  </Label>
                  <RadioGroup
                    value={formData.productionType}
                    onValueChange={(value) =>
                      handleInputChange('productionType', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='job' id='prod-job' />
                      <Label htmlFor='prod-job'>Job</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='batch' id='prod-batch' />
                      <Label htmlFor='prod-batch'>Batch</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='mass' id='prod-mass' />
                      <Label htmlFor='prod-mass'>Mass</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Manufacturing Limitations */}
                <div className='space-y-2'>
                  <Label htmlFor='manufacturingLimitations'>
                    Do you have any limitations on manufacturing methods? *
                  </Label>
                  <Textarea
                    id='manufacturingLimitations'
                    value={formData.manufacturingLimitations}
                    onChange={(e) =>
                      handleInputChange(
                        'manufacturingLimitations',
                        e.target.value
                      )
                    }
                    placeholder='Describe any manufacturing method limitations'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>

                {/* Material Limitations */}
                <div className='space-y-2'>
                  <Label htmlFor='materialLimitations'>
                    Do you have any limitations on materials *
                  </Label>
                  <Textarea
                    id='materialLimitations'
                    value={formData.materialLimitations}
                    onChange={(e) =>
                      handleInputChange('materialLimitations', e.target.value)
                    }
                    placeholder='Describe any material limitations'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>

                {/* BOM Upload */}
                <div className='space-y-2'>
                  <MultipleDriveLinks
                    id='bom-drive-link'
                    label='BOM Drive Link *'
                    value={driveLinks.bom || []}
                    onChange={(value) => handleDriveLinkChange('bom', value)}
                    placeholder='Provide Google Drive link for Bill of Materials.'
                    showError={true}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supply Chain & Quality Control</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Existing Suppliers */}
                <div className='space-y-3'>
                  <Label>
                    Do you have existing suppliers for key components and
                    materials? (Yes/No) *
                  </Label>
                  <RadioGroup
                    value={formData.hasExistingSuppliers}
                    onValueChange={(value) =>
                      handleInputChange('hasExistingSuppliers', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='suppliers-yes' />
                      <Label htmlFor='suppliers-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='suppliers-no' />
                      <Label htmlFor='suppliers-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Quality Control Plan */}
                <div className='space-y-3'>
                  <Label>
                    Do you need a quality control plan for production? (Yes/No)
                    *
                  </Label>
                  <RadioGroup
                    value={formData.needsQualityControl}
                    onValueChange={(value) =>
                      handleInputChange('needsQualityControl', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='quality-yes' />
                      <Label htmlFor='quality-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='quality-no' />
                      <Label htmlFor='quality-no'>No</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Certification Standards */}
                <div className='space-y-2'>
                  <Label htmlFor='certificationStandards'>
                    Are there specific industry certifications or compliance
                    standards your product must meet? (Short text) *
                  </Label>
                  <Input
                    id='certificationStandards'
                    value={formData.certificationStandards}
                    onChange={(e) =>
                      handleInputChange(
                        'certificationStandards',
                        e.target.value
                      )
                    }
                    placeholder='e.g., ISO 9001, CE, FDA, etc.'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
                </div>

                {/* Environmental Testing */}
                <div className='space-y-3'>
                  <Label>
                    Will you require environmental testing, batch testing or
                    pre-shipment, Quality control frame works? (Yes/No) *
                  </Label>
                  <RadioGroup
                    value={formData.requiresEnvironmentalTesting}
                    onValueChange={(value) =>
                      handleInputChange('requiresEnvironmentalTesting', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='testing-yes' />
                      <Label htmlFor='testing-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='testing-no' />
                      <Label htmlFor='testing-no'>No</Label>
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

                {/* Additional Files */}
                <div className='space-y-2'>
                  <MultipleDriveLinks
                    id='additional-drive-link'
                    label='Do you wish share any additional files'
                    value={driveLinks.additional || []}
                    onChange={(value) =>
                      handleDriveLinkChange('additional', value)
                    }
                    placeholder='Enter Google Drive link for additional files'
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
                Submit Production Ready Form
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
