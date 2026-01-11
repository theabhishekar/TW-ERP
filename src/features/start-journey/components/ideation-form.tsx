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
  ExternalLink
} from 'lucide-react';
import { SingleDriveLink } from '@/components/single-drive-link';
import { MultipleDriveLinks } from '@/components/multiple-drive-links';
import { useRouter } from 'next/navigation';
import { showToast } from '@/lib/toast';

interface IdeationFormData {
  projectTitle: string;
  briefOverview: string;
  applicationUseCase: string;
  organizationName: string;
  teamMembers?: string;
  experience: string;
  isPartOfLargerProject: string;
  projectDuration: string;
  valueProposition: string;
  threeFunctions: string;
  coreFeatures: string;
  technicalChallenges: string;
  parallelProducts: string;
  backgroundWork: string;
  fundingSource: string;
  otherFunding: string;
  projectDomain: string;
  agreeToDisclaimer: boolean;
  driveLink?: string[];
}

interface IdeationFormProps {
  onBack: () => void;
  onSubmit: (data: IdeationFormData) => void;
}

export default function IdeationForm({ onBack, onSubmit }: IdeationFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [formData, setFormData] = useState<IdeationFormData>({
    projectTitle: '',
    briefOverview: '',
    applicationUseCase: '',
    organizationName: '',
    teamMembers: '',
    experience: '',
    isPartOfLargerProject: '',
    projectDuration: '',
    valueProposition: '',
    threeFunctions: '',
    coreFeatures: '',
    technicalChallenges: '',
    parallelProducts: '',
    backgroundWork: '',
    fundingSource: '',
    otherFunding: '',
    projectDomain: '',
    agreeToDisclaimer: false
  });

  const [driveLink, setDriveLink] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    field: keyof IdeationFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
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
      !formData.valueProposition ||
      !formData.threeFunctions ||
      !formData.coreFeatures ||
      !formData.technicalChallenges ||
      !formData.parallelProducts ||
      !formData.backgroundWork ||
      !formData.fundingSource ||
      !formData.projectDomain ||
      !formData.agreeToDisclaimer
    ) {
      showToast.warning(
        'Form incomplete',
        'Please fill in all required fields and agree to the disclaimer.'
      );
      return;
    }

    // Move to review step instead of immediate submission
    setCurrentStep('review');
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return; // Prevent multiple submissions

    setIsSubmitting(true);
    let emailSent = false;

    try {
      // Send email with form data and drive link
      const { sendPDFormEmailViaAPI } = await import(
        '@/lib/utils/pd-form-email-utils'
      );

      // Include drive link in form data
      const formDataWithLink = { ...formData, driveLink };

      // Send email (no files, just form data with drive link)
      await sendPDFormEmailViaAPI('ideation', formDataWithLink, {});
      emailSent = true;
      console.log('Ideation form email sent successfully');
    } catch (error) {
      console.error('Failed to send ideation form email:', error);

      // Check if it's a critical error that should stop submission
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('Unauthorized')) {
        showToast.error('Session expired', 'Please log in again.');
        window.location.href = '/auth/sign-in';
        setIsSubmitting(false);
        return;
      }

      // For other errors, log them but continue with form submission
      console.warn(
        'Email sending failed, but continuing with form submission:',
        errorMessage
      );
    } finally {
      setIsSubmitting(false);
    }

    // Always show acknowledgment - form submission should succeed regardless of email status
    setShowAcknowledgment(true);

    // Show appropriate message based on email status
    if (!emailSent) {
      // Optional: Show a subtle notification that email failed but form was submitted
      setTimeout(() => {
        console.log(
          'Note: Form submitted successfully, but email notification may have failed.'
        );
      }, 1000);
    }
  };

  const handleAcknowledgmentClose = () => {
    setShowAcknowledgment(false);
    onSubmit({ ...formData, driveLink });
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

  // Helper function to get display value for radio group selections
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

  // Review Component
  const ReviewPage = () => (
    <div className='space-y-6'>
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
          <h1 className='text-3xl font-bold'>Review Your Submission</h1>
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

        {/* Product Details Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Product Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Value Proposition ({wordCount(formData.valueProposition)}/150
                  words)
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.valueProposition || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Three Functions to Validate
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.threeFunctions || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Core Features ({wordCount(formData.coreFeatures)}/150 words)
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.coreFeatures || 'Not provided'}
                </p>
              </div>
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
                  Additional Files (Drive Link)
                </Label>
                <div className='mt-1 space-y-2'>
                  {driveLink && driveLink.length > 0 ? (
                    driveLink.map((link, index) => (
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
              {isSubmitting ? 'Submitting...' : 'Submit Final Application'}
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
        <div className='space-y-6'>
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
              <h1 className='text-3xl font-bold'>Ideation Form</h1>
              <p className='text-muted-foreground'>
                TRL 0-3 - Idea / Concept Validation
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
                    placeholder='Please describe your idea in your own words'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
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
                    required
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
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Value Proposition */}
                <div className='space-y-2'>
                  <Label htmlFor='valueProposition'>
                    Value proposition of your product (150 words) *
                    <span className='text-muted-foreground ml-2 text-sm'>
                      ({wordCount(formData.valueProposition)}/150 words)
                    </span>
                  </Label>
                  <Textarea
                    id='valueProposition'
                    value={formData.valueProposition}
                    onChange={(e) =>
                      handleInputChange('valueProposition', e.target.value)
                    }
                    placeholder='Describe the value your product brings'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

                {/* Three Functions */}
                <div className='space-y-2'>
                  <Label htmlFor='threeFunctions'>
                    What are the 3 Functions your idea needs to validate? *
                  </Label>
                  <Textarea
                    id='threeFunctions'
                    value={formData.threeFunctions}
                    onChange={(e) =>
                      handleInputChange('threeFunctions', e.target.value)
                    }
                    placeholder='List the 3 key functions that need validation'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={3}
                    required
                  />
                </div>

                {/* Core Features */}
                <div className='space-y-2'>
                  <Label htmlFor='coreFeatures'>
                    What is the core Features that your idea needs to validate?
                    (150 words) *
                    <span className='text-muted-foreground ml-2 text-sm'>
                      ({wordCount(formData.coreFeatures)}/150 words)
                    </span>
                  </Label>
                  <Textarea
                    id='coreFeatures'
                    value={formData.coreFeatures}
                    onChange={(e) =>
                      handleInputChange('coreFeatures', e.target.value)
                    }
                    placeholder='Describe the core features for validation'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
                    required
                  />
                </div>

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
                    placeholder='Describe your previous work on this project'
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    rows={4}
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
                {/* Drive Link */}
                <MultipleDriveLinks
                  id='driveLink'
                  label='Do you wish to share any additional files? (Google Drive Link)'
                  value={driveLink || []}
                  onChange={setDriveLink}
                  placeholder='Enter Google Drive link for additional files (optional)'
                  className='placeholder:text-muted-foreground/50 placeholder:italic'
                />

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
                      className='placeholder:text-muted-foreground/50 mt-2 placeholder:italic'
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
                Submit Ideation Form
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
