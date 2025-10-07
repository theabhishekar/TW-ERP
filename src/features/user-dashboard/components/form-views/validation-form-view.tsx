'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Download, ExternalLink, Copy } from 'lucide-react';
import { formatDateForTable } from '@/lib/format';
import { useState } from 'react';

// Drive Link Display Component
function DriveLinkDisplay({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleOpenLink = () => {
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className='flex items-center gap-2'>
      <a
        href={link}
        target='_blank'
        rel='noopener noreferrer'
        className='flex max-w-[300px] items-center gap-1 truncate text-sm text-blue-600 hover:underline'
        title={link}
      >
        <ExternalLink className='h-3 w-3 flex-shrink-0' />
        View shared files
      </a>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        onClick={handleCopy}
        className='h-6 w-6 p-0'
        title='Copy link'
      >
        {copied ? (
          <CheckCircle className='h-3 w-3 text-green-500' />
        ) : (
          <Copy className='h-3 w-3' />
        )}
      </Button>
    </div>
  );
}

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

  // Internal submission information
  submittedByInternal?: boolean;
  submittedByInternalUserId?: string;
  submittedByInternalUserName?: string;
  submittedAt?: string;
}

interface ValidationFormViewProps {
  formData: ValidationFormData;
}

export default function ValidationFormView({
  formData
}: ValidationFormViewProps) {
  const wordCount = (text: string) =>
    text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;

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

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    return formatDateForTable(dateString);
  };

  const handleDownload = (file: {
    name: string;
    size: number;
    type?: string;
    data?: string;
  }) => {
    if (!file.data) {
      console.error('No file data available for download');
      return;
    }

    try {
      const byteCharacters = atob(file.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], {
        type: file.type || 'application/octet-stream'
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  return (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Internal Submission Attribution */}
      {formData.submittedByInternal && (
        <Card className='border-blue-200 bg-blue-50'>
          <CardContent className='p-4'>
            <div className='flex items-center gap-2'>
              <Badge
                variant='outline'
                className='border-blue-300 bg-blue-100 text-blue-800'
              >
                Internal Submission
              </Badge>
              <span className='text-sm text-blue-700'>
                This project was submitted by{' '}
                <span className='font-medium'>
                  {formData.submittedByInternalUserName || 'Internal User'}
                </span>
                {formData.submittedAt && (
                  <span className='text-blue-600'>
                    {' '}
                    on {formatDate(formData.submittedAt)}
                  </span>
                )}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header */}
      <div className='mb-6'>
        <h1 className='text-3xl font-bold'>Review Your MVP Submission</h1>
        <p className='text-muted-foreground'>Form submission details</p>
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
                  {wordCount(formData.briefOverview || '')}/150 words)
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
              {formData.teamMembers && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Number of Team Members
                  </Label>
                  <p className='mt-1 text-sm'>{formData.teamMembers}</p>
                </div>
              )}
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Experience related to this project *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.experience
                    ? getExperienceDisplay(formData.experience)
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Part of larger project: *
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
                  Project Duration: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.projectDuration || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Project Domain: *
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
                  Has validated MVP: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.hasValidatedMVP
                    ? formData.hasValidatedMVP === 'yes'
                      ? 'Yes'
                      : 'No'
                    : 'Not provided'}
                  {formData.hasValidatedMVP === 'other' &&
                    formData.validatedMVPOther &&
                    ` - ${formData.validatedMVPOther}`}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  MVP Reference Document
                </Label>
                {formData.driveLinks?.mvpReference &&
                formData.driveLinks.mvpReference.length > 0 ? (
                  <div className='mt-1 space-y-2'>
                    {formData.driveLinks.mvpReference.map((link, index) => (
                      <DriveLinkDisplay key={index} link={link} />
                    ))}
                  </div>
                ) : (
                  <p className='mt-1 text-sm'>No drive link provided</p>
                )}
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Additional Files
                </Label>
                {formData.driveLinks?.additional &&
                formData.driveLinks.additional.length > 0 ? (
                  <div className='mt-1 space-y-2'>
                    {formData.driveLinks.additional.map((link, index) => (
                      <DriveLinkDisplay key={index} link={link} />
                    ))}
                  </div>
                ) : (
                  <p className='mt-1 text-sm'>No additional files shared</p>
                )}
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
                  Services Required: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.servicesRequired &&
                  formData.servicesRequired.length > 0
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
                  Expected Deliverables: *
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
                  Has conducted trials: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.hasConductedTrials
                    ? formData.hasConductedTrials === 'yes'
                      ? 'Yes'
                      : 'No'
                    : 'Not provided'}
                  {formData.hasConductedTrials === 'other' &&
                    formData.trialsOther &&
                    ` - ${formData.trialsOther}`}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Feedback Results:
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.feedbackResults || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Aiming for mass production: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.aimingMassProduction
                    ? formData.aimingMassProduction === 'yes'
                      ? 'Yes'
                      : 'No'
                    : 'Not provided'}
                </p>
              </div>
              {formData.aimingMassProduction === 'yes' && (
                <>
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      First Batch Volume:
                    </Label>
                    <p className='mt-1 text-sm'>
                      {formData.firstBatchVolume || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Yearly Production Volume:
                    </Label>
                    <p className='mt-1 text-sm'>
                      {formData.yearlyProductionVolume || 'Not provided'}
                    </p>
                  </div>
                </>
              )}
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Require packaging: *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.requirePackaging
                    ? formData.requirePackaging === 'yes'
                      ? 'Yes'
                      : 'No'
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Ongoing Support: *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.ongoingSupport || 'Not provided'}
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
                  Technical Challenges: *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.technicalChallenges || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Parallel Products: *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.parallelProducts || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Background Work: *
                </Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>
                  {formData.backgroundWork || 'Not provided'}
                </p>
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
      </div>
    </div>
  );
}
