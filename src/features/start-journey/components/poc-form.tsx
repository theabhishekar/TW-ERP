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
  X,
  Copy,
  ExternalLink,
  Upload
} from 'lucide-react';
import { SingleDriveLink } from '@/components/single-drive-link';
import { MultipleDriveLinks } from '@/components/multiple-drive-links';
import { useRouter } from 'next/navigation';

interface POCFormData {
  projectTitle: string;
  briefOverview: string;
  applicationUseCase: string;
  organizationName: string;
  teamMembers?: string;
  experience: string;
  isPartOfLargerProject: string;
  projectDuration: string;
  projectDomain: string;
  hasPrototype: string;
  otherPrototype: string;
  intendedUsers: string;
  testingNeeds: string[];
  otherTesting: string;
  testingUsage: string;
  performanceBenchmarks: string;
  featuresList: string;
  technicalChallenges: string;
  parallelProducts: string;
  backgroundWork: string;
  fundingSource: string;
  otherFunding: string;
  agreeToDisclaimer: boolean;
  driveLinks?: {
    pocReference?: string;
    additional?: string[];
  };
}

interface POCFormProps {
  onBack: () => void;
  onSubmit: (data: POCFormData) => void;
}

export default function POCForm({ onBack, onSubmit }: POCFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [formData, setFormData] = useState<POCFormData>({
    projectTitle: '',
    briefOverview: '',
    applicationUseCase: '',
    organizationName: '',
    teamMembers: '',
    experience: '',
    isPartOfLargerProject: '',
    projectDuration: '',
    projectDomain: '',
    hasPrototype: '',
    otherPrototype: '',
    intendedUsers: '',
    testingNeeds: [],
    otherTesting: '',
    testingUsage: '',
    performanceBenchmarks: '',
    featuresList: '',
    technicalChallenges: '',
    parallelProducts: '',
    backgroundWork: '',
    fundingSource: '',
    otherFunding: '',
    agreeToDisclaimer: false
  });

  const [driveLinks, setDriveLinks] = useState<{
    pocReference: string;
    additional: string[];
  }>({
    pocReference: '',
    additional: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    field: keyof POCFormData,
    value: string | string[] | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrototypeChange = (value: string) => {
    // Update the form data
    handleInputChange('hasPrototype', value);

    // Clear POC reference drive link if user doesn't have prototype
    if (value !== 'yes' && value !== 'yes-iterations') {
      setDriveLinks((prev) => ({
        ...prev,
        pocReference: ''
      }));
    }
  };

  const handleTestingNeedsChange = (option: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      testingNeeds: checked
        ? [...prev.testingNeeds, option]
        : prev.testingNeeds.filter((item: any) => item !== option)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.projectTitle ||
      !formData.briefOverview ||
      !formData.applicationUseCase ||
      !formData.organizationName ||
      !formData.experience ||
      !formData.isPartOfLargerProject ||
      !formData.projectDuration ||
      !formData.projectDomain ||
      !formData.hasPrototype ||
      !formData.intendedUsers ||
      formData.testingNeeds.length === 0 ||
      !formData.testingUsage ||
      !formData.performanceBenchmarks ||
      !formData.featuresList ||
      !formData.technicalChallenges ||
      !formData.parallelProducts ||
      !formData.backgroundWork ||
      !formData.fundingSource ||
      !formData.agreeToDisclaimer
    ) {
      alert('Please fill in all required fields and agree to the disclaimer.');
      return;
    }

    // Conditional validation for POC reference drive link
    if (
      (formData.hasPrototype === 'yes' ||
        formData.hasPrototype === 'yes-iterations') &&
      !driveLinks.pocReference.trim()
    ) {
      alert(
        'Please provide a POC reference drive link since you have a prototype.'
      );
      return;
    }

    // Move to review step instead of immediate submission
    setCurrentStep('review');
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Send email with form data and attachments
      const { sendPDFormEmailViaAPI } = await import(
        '@/lib/utils/pd-form-email-utils'
      );

      // Prepare form data with drive links
      const formDataWithDriveLinks = {
        ...formData,
        driveLinks
      };

      // Send email
      await sendPDFormEmailViaAPI('poc', formDataWithDriveLinks);

      console.log('POC form email sent successfully');
      setShowAcknowledgment(true);
    } catch (error) {
      console.error('Failed to send POC form email:', error);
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
            Thank you for submitting your application. Your submission has been
            received and is now under review.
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

        <Button onClick={handleAcknowledgmentClose} className='w-full'>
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

  const testingOptions = [
    'Durability',
    'Load/strength',
    'Safety',
    'Environmental resistance (heat, humidity, water, etc.)',
    'Assembly',
    'Other'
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

  const getPrototypeDisplay = (value: string) => {
    const prototypeMap: Record<string, string> = {
      'working-prototype': 'Yes, a working prototype',
      'basic-proof': 'Yes, basic proof of concept',
      'design-concepts': 'Design concepts only',
      other: 'Other'
    };
    return prototypeMap[value] || value;
  };

  // Review Component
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
          <h1 className='text-3xl font-bold'>Review Your POC Submission</h1>
          <p className='text-muted-foreground'>
            Please review your answers before final submission
          </p>
        </div>
      </div>

      <div className='space-y-6'>
        {/* Project Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Project Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Title / Name
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectTitle || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Brief Overview ({wordCount(formData.briefOverview)}/150 words)
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.briefOverview || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Application / Use Case
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.applicationUseCase || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Team & Experience Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Team & Experience</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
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
                  Experience Level
                </Label>
                <p className='mt-1 text-sm'>
                  {getExperienceDisplay(formData.experience) || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Part of Larger Project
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
                  Project Duration
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDuration || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Domain
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDomain || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proof of Concept Details Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Proof of Concept Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Prototype Status
                </Label>
                <p className='mt-1 text-sm'>
                  {getPrototypeDisplay(formData.hasPrototype) || 'Not provided'}
                  {formData.hasPrototype === 'other' &&
                    formData.otherPrototype &&
                    ` - ${formData.otherPrototype}`}
                </p>
              </div>
              {/* Only show POC Reference if user has prototype */}
              {(formData.hasPrototype === 'yes' ||
                formData.hasPrototype === 'yes-iterations') && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    POC Reference Document
                  </Label>
                  <p className='mt-1 text-sm'>
                    {driveLinks.pocReference ? (
                      <a
                        href={driveLinks.pocReference}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-blue-600 underline hover:text-blue-800'
                      >
                        {driveLinks.pocReference}
                      </a>
                    ) : (
                      'No drive link provided'
                    )}
                  </p>
                </div>
              )}
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Features List and Supporting Technologies
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.featuresList || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Intended Users
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.intendedUsers || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Testing Requirements Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Testing Requirements</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Testing Needs
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.testingNeeds.length > 0
                    ? formData.testingNeeds.join(', ')
                    : 'Not provided'}
                  {formData.testingNeeds.includes('Other') &&
                    formData.otherTesting &&
                    ` - ${formData.otherTesting}`}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Testing Usage
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.testingUsage || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Performance Benchmarks
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.performanceBenchmarks || 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Additional Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Technical Challenges
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.technicalChallenges || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Parallel Products
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.parallelProducts || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Background Work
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
                  Funding Source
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
            className='flex items-center space-x-2'
          >
            <CheckCircle className='h-4 w-4' />
            <span>
              {isSubmitting ? 'Submitting...' : 'Submit Final POC Application'}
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
                Validated Proof of Concept Form
              </h1>
              <p className='text-muted-foreground'>
                TRL 4-6 - Technology validated in lab environment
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
                    Brief Overview (150 words only) *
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
                    placeholder='Provide a brief overview of your project'
                    className='placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Application/Use Case */}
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
                    Project Domain/Industry *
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
                <CardTitle>Proof of Concept Details</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Has Prototype */}
                <div className='space-y-3'>
                  <Label>
                    Do you already have a prototype that confirms your Proof of
                    Concept (POC)? *
                  </Label>
                  <RadioGroup
                    value={formData.hasPrototype}
                    onValueChange={handlePrototypeChange}
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='prototype-yes' />
                      <Label htmlFor='prototype-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='prototype-no' />
                      <Label htmlFor='prototype-no'>No</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem
                        value='yes-iterations'
                        id='prototype-iterations'
                      />
                      <Label htmlFor='prototype-iterations'>
                        Yes but I need iterations
                      </Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='other' id='prototype-other' />
                      <Label htmlFor='prototype-other'>Other:</Label>
                    </div>
                  </RadioGroup>
                  {formData.hasPrototype === 'other' && (
                    <Input
                      value={formData.otherPrototype}
                      onChange={(e) =>
                        handleInputChange('otherPrototype', e.target.value)
                      }
                      placeholder='Please specify'
                      className='placeholder:text-muted-foreground/50 mt-2 placeholder:italic'
                    />
                  )}
                </div>

                {/* POC Reference Drive Link - Only show if user has prototype */}
                {(formData.hasPrototype === 'yes' ||
                  formData.hasPrototype === 'yes-iterations') && (
                  <div className='space-y-2'>
                    <SingleDriveLink
                      id='pocReference'
                      label='Please provide THE REFERENCE DRIVE LINK validating your Proof of concept'
                      value={driveLinks.pocReference}
                      onChange={(value) =>
                        setDriveLinks((prev) => ({
                          ...prev,
                          pocReference: value
                        }))
                      }
                      placeholder='Enter Google Drive link for POC reference files'
                    />
                  </div>
                )}

                {/* Features List */}
                <div className='space-y-2'>
                  <Label htmlFor='featuresList'>
                    Please provide features list and supporting technologies to
                    proceed to next stage *
                  </Label>
                  <Textarea
                    id='featuresList'
                    value={formData.featuresList}
                    onChange={(e) =>
                      handleInputChange('featuresList', e.target.value)
                    }
                    placeholder='Describe the features list and supporting technologies'
                    className='placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Intended Users */}
                <div className='space-y-2'>
                  <Label htmlFor='intendedUsers'>
                    Who are the intended users of your product/solution? *
                  </Label>
                  <Textarea
                    id='intendedUsers'
                    value={formData.intendedUsers}
                    onChange={(e) =>
                      handleInputChange('intendedUsers', e.target.value)
                    }
                    placeholder='Describe your target users'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Testing Requirements</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Testing Needs */}
                <div className='space-y-3'>
                  <Label>Do you need testing for: (Multiple choice) *</Label>
                  <div className='space-y-2'>
                    {testingOptions.map((option: any) => (
                      <div key={option} className='flex items-center space-x-2'>
                        <Checkbox
                          id={`testing-${option}`}
                          checked={formData.testingNeeds.includes(option)}
                          onCheckedChange={(checked) =>
                            handleTestingNeedsChange(option, !!checked)
                          }
                        />
                        <Label htmlFor={`testing-${option}`}>{option}</Label>
                      </div>
                    ))}
                  </div>
                  {formData.testingNeeds.includes('Other') && (
                    <Input
                      value={formData.otherTesting}
                      onChange={(e) =>
                        handleInputChange('otherTesting', e.target.value)
                      }
                      placeholder='Please specify other testing needs'
                      className='placeholder:text-muted-foreground/50 mt-2 placeholder:italic'
                    />
                  )}
                </div>

                {/* Testing Usage */}
                <div className='space-y-3'>
                  <Label>How will testing results be used? *</Label>
                  <RadioGroup
                    value={formData.testingUsage}
                    onValueChange={(value) =>
                      handleInputChange('testingUsage', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem
                        value='refine-design'
                        id='refine-design'
                      />
                      <Label htmlFor='refine-design'>
                        To refine the design
                      </Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem
                        value='secure-funding'
                        id='secure-funding'
                      />
                      <Label htmlFor='secure-funding'>
                        To secure funding/investors
                      </Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='compliance' id='compliance' />
                      <Label htmlFor='compliance'>
                        To meet compliance or certification requirements
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Performance Benchmarks */}
                <div className='space-y-2'>
                  <Label htmlFor='performanceBenchmarks'>
                    Are there specific performance benchmarks, certifications,
                    standards to meet? *
                  </Label>
                  <Input
                    id='performanceBenchmarks'
                    value={formData.performanceBenchmarks}
                    onChange={(e) =>
                      handleInputChange('performanceBenchmarks', e.target.value)
                    }
                    placeholder='Describe specific benchmarks or standards'
                    className='placeholder:italic'
                    required
                  />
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
                    Any technical challenges you foresee? *
                  </Label>
                  <Textarea
                    id='technicalChallenges'
                    value={formData.technicalChallenges}
                    onChange={(e) =>
                      handleInputChange('technicalChallenges', e.target.value)
                    }
                    placeholder='Describe any technical challenges you anticipate'
                    className='placeholder:italic'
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
                    className='placeholder:italic'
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
                    placeholder='Describe your previous work on this project'
                    className='placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Additional Files Drive Link */}
                <div className='space-y-2'>
                  <MultipleDriveLinks
                    id='additionalFiles'
                    label='Do you wish to share any additional files via drive link?'
                    value={driveLinks.additional || []}
                    onChange={(value) =>
                      setDriveLinks((prev) => ({ ...prev, additional: value }))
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
                      <RadioGroupItem value='other' id='other-funding' />
                      <Label htmlFor='other-funding'>Other:</Label>
                    </div>
                  </RadioGroup>
                  {formData.fundingSource === 'other' && (
                    <Input
                      value={formData.otherFunding}
                      onChange={(e) =>
                        handleInputChange('otherFunding', e.target.value)
                      }
                      placeholder='Please specify other funding source'
                      className='mt-2'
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

            <div className='flex justify-end space-x-4 pt-6'>
              <Button type='button' variant='outline' onClick={onBack}>
                Cancel
              </Button>
              <Button type='submit' size='lg'>
                Submit POC Form
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
