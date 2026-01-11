// @ts-nocheck
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Download,
  ExternalLink,
  Calendar,
  Truck,
  CheckCircle,
  Copy,
  Plus
} from 'lucide-react';
import { formatDateForTable } from '@/lib/format';
import { showToast } from '@/lib/toast';
import { useState, useEffect } from 'react';
import AddOrderUpdateDialog from '@/components/modal/add-order-update-dialog';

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

  // Internal submission information
  submittedByInternal?: boolean;
  submittedByInternalUserId?: string;
  submittedByInternalUserName?: string;
  submittedAt?: string;
}

interface POCFormViewProps {
  formData: POCFormData;
  projectId?: string;
}

export default function POCFormView({ formData, projectId }: POCFormViewProps) {
  const [showAddUpdateDialog, setShowAddUpdateDialog] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState<any[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);

  useEffect(() => {
    if (projectId) {
      fetchOrderUpdates();
    } else {
      setLoadingUpdates(false);
    }
  }, [projectId]);

  const fetchOrderUpdates = async () => {
    try {
      const response = await fetch(
        `/api/order-updates?orderId=${projectId}&orderType=PD`
      );
      if (response.ok) {
        const result = await response.json();
        setOrderUpdates(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching updates:', error);
    } finally {
      setLoadingUpdates(false);
    }
  };
  const wordCount = (text: string) =>
    text
      .trim()
      .split(/\s+/)
      .filter((word: any) => word.length > 0).length;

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

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    return formatDateForTable(dateString);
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
        <h1 className='text-3xl font-bold'>Review Your POC Submission</h1>
        <p className='text-muted-foreground'>Form submission details</p>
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
                  {formData.driveLinks?.pocReference ? (
                    <div className='mt-1'>
                      <DriveLinkDisplay
                        link={formData.driveLinks.pocReference}
                      />
                    </div>
                  ) : (
                    <p className='mt-1 text-sm'>No drive link provided</p>
                  )}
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
                {formData.driveLinks?.additional &&
                formData.driveLinks.additional.length > 0 ? (
                  <div className='mt-1 space-y-2'>
                    {formData.driveLinks.additional.map((link, index) => (
                      <DriveLinkDisplay key={index} link={link} />
                    ))}
                  </div>
                ) : (
                  <p className='mt-1 text-sm'>
                    No additional drive link provided
                  </p>
                )}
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

        {/* New Updates Section */}
        {projectId && (
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='flex items-center space-x-2'>
                  <CheckCircle className='h-5 w-5 text-green-500' />
                  <span>New Updates (if required)</span>
                </CardTitle>
                <Button
                  size='sm'
                  onClick={() => setShowAddUpdateDialog(true)}
                  className='flex items-center space-x-1'
                >
                  <Plus className='h-4 w-4' />
                  <span>Add Update</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingUpdates ? (
                <p className='text-muted-foreground text-sm'>
                  Loading updates...
                </p>
              ) : orderUpdates.length > 0 ? (
                <div className='space-y-3'>
                  {orderUpdates.map((update: any) => (
                    <div key={update.id} className='rounded-md border p-3'>
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='mb-2 flex items-center space-x-2'>
                            <Badge variant='secondary' className='text-xs'>
                              {update.user.firstName} {update.user.lastName}
                            </Badge>
                            <span className='text-muted-foreground text-xs'>
                              {formatDateForTable(update.createdAt)}
                            </span>
                          </div>
                          <p className='mb-2 text-sm'>{update.comment}</p>
                          <div className='flex items-center space-x-2'>
                            <Button
                              size='sm'
                              variant='link'
                              className='h-auto p-0 text-blue-600'
                              onClick={() =>
                                window.open(
                                  update.driveLink,
                                  '_blank',
                                  'noopener,noreferrer'
                                )
                              }
                            >
                              <ExternalLink className='mr-1 h-3 w-3' />
                              View shared files
                            </Button>
                            <Button
                              size='sm'
                              variant='ghost'
                              className='h-6 w-6 p-0'
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(
                                    update.driveLink
                                  );
                                  showToast.success(
                                    'Copied',
                                    'Drive link copied to clipboard'
                                  );
                                } catch (err) {
                                  console.error('Failed to copy link:', err);
                                }
                              }}
                            >
                              <Copy className='h-3 w-3' />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className='text-muted-foreground text-sm'>
                  No additional updates have been added yet. Click "Add Update"
                  to add new drive links and comments.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add Update Dialog */}
      {projectId && (
        <AddOrderUpdateDialog
          isOpen={showAddUpdateDialog}
          onClose={() => setShowAddUpdateDialog(false)}
          onSuccess={fetchOrderUpdates}
          orderId={projectId}
          orderType='PD'
        />
      )}
    </div>
  );
}
