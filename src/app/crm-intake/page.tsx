'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  crmIntakeSchema,
  type CRMIntakeFormData
} from '@/lib/validations/crm-intake';
import { AlertCircle } from 'lucide-react';

const userTypeOptions = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'STARTUP', label: 'Startup' },
  { value: 'INDUSTRY_CORPORATION', label: 'Industry / Corporation' },
  { value: 'ACADEMIA_UNIVERSITY', label: 'Academia / University' },
  { value: 'VENDOR', label: 'Vendor' },
  { value: 'OTHER', label: 'Other' }
];

const purposeOptions = [
  { value: 'PRODUCT_DEVELOPMENT', label: 'Product Development' },
  { value: 'FABRICATION_MANUFACTURING', label: 'Fabrication & Manufacturing' },
  { value: 'INCUBATION', label: 'Incubation' },
  { value: 'LEARNING_DEVELOPMENT', label: 'Learning & Development' },
  { value: 'EVENTS', label: 'Events' },
  { value: 'COMMUNITY', label: 'Community' },
  { value: 'EXPLORE_TWORKS', label: 'Explore T-Works' },
  { value: 'CAREERS_INTERNSHIPS', label: 'Careers & Internships' },
  { value: 'OTHER', label: 'Other' }
];

const discoveryOptions = [
  { value: 'NEWSLETTER', label: 'Newsletter' },
  { value: 'SOCIAL_MEDIA', label: 'Social Media' },
  { value: 'WEBSITE', label: 'Website' },
  { value: 'WALK_IN', label: 'Walk-in' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'OTHER', label: 'Other' }
];

export default function CRMIntakePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const service = searchParams.get('service');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<CRMIntakeFormData>({
    resolver: zodResolver(crmIntakeSchema),
    defaultValues: {
      purposeOfVisit:
        service === 'fabrication'
          ? ['FABRICATION_MANUFACTURING']
          : service === 'product-development'
            ? ['PRODUCT_DEVELOPMENT']
            : []
    }
  });

  const selectedUserType = watch('userType');
  const selectedPurposes = watch('purposeOfVisit') || [];
  const selectedDiscovery = watch('discoverySource');

  const onSubmit = async (data: CRMIntakeFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/crm-intake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('Failed to submit form');
      }

      const result = await response.json();
      console.log('Form submitted successfully:', result);

      // Redirect based on service type or return to previous page
      if (service === 'fabrication') {
        router.push('/fabrication-form');
      } else if (service === 'product-development') {
        router.push('/product-development-form');
      } else {
        // Check if there's a return URL in the search params
        const returnUrl = searchParams.get('returnUrl');
        if (returnUrl) {
          router.push(returnUrl);
        } else {
          router.push('/client/dashboard');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='min-h-screen overflow-y-auto'>
      <div className='container mx-auto px-4 py-10'>
        <Card className='mx-auto max-w-3xl'>
          <CardHeader>
            <CardTitle>CRM Intake Form</CardTitle>
            <CardDescription>
              Your responses will ensure we connect you with the right team and
              make your experience at T-Works meaningful and productive.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
              {/* User Type */}
              <div className='space-y-3'>
                <Label>Role / Designation / I am a: *</Label>
                <RadioGroup
                  value={watch('userType')}
                  onValueChange={(value) => setValue('userType', value as any)}
                >
                  {userTypeOptions.map((option) => (
                    <div
                      key={option.value}
                      className='flex items-center space-x-2'
                    >
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label htmlFor={option.value}>{option.label}</Label>
                    </div>
                  ))}
                </RadioGroup>
                {selectedUserType === 'OTHER' && (
                  <Input
                    {...register('otherUserType')}
                    placeholder='Please specify'
                    className='mt-2'
                  />
                )}
                {errors.userType && (
                  <p className='text-destructive text-sm'>
                    {errors.userType.message}
                  </p>
                )}
              </div>

              {/* Personal Information */}
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-2'>
                  <Label htmlFor='fullName'>Full Name *</Label>
                  <Input
                    id='fullName'
                    {...register('fullName')}
                    placeholder='John Doe'
                  />
                  {errors.fullName && (
                    <p className='text-destructive text-sm'>
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='email'>Email *</Label>
                  <Input
                    id='email'
                    type='email'
                    {...register('email')}
                    placeholder='john@example.com'
                  />
                  {errors.email && (
                    <p className='text-destructive text-sm'>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='phone'>Phone *</Label>
                  <Input
                    id='phone'
                    type='tel'
                    {...register('phone')}
                    placeholder='+91 98765 43210'
                  />
                  {errors.phone && (
                    <p className='text-destructive text-sm'>
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='organizationName'>
                    Organization/Company/University Name
                  </Label>
                  <Input
                    id='organizationName'
                    {...register('organizationName')}
                    placeholder='Your organization'
                  />
                </div>
              </div>

              {/* Purpose of Visit */}
              <div className='space-y-3'>
                <Label>What brings you to T-Works today? *</Label>
                <div className='space-y-2'>
                  {purposeOptions.map((option) => (
                    <div
                      key={option.value}
                      className='flex items-center space-x-2'
                    >
                      <Checkbox
                        id={option.value}
                        checked={selectedPurposes.includes(option.value as any)}
                        onCheckedChange={(checked) => {
                          const current = watch('purposeOfVisit') || [];
                          if (checked) {
                            setValue('purposeOfVisit', [
                              ...current,
                              option.value as any
                            ]);
                          } else {
                            setValue(
                              'purposeOfVisit',
                              current.filter((v) => v !== option.value)
                            );
                          }
                        }}
                      />
                      <Label htmlFor={option.value}>{option.label}</Label>
                    </div>
                  ))}
                </div>
                {selectedPurposes.includes('OTHER') && (
                  <Input
                    {...register('otherPurpose')}
                    placeholder='Please specify'
                    className='mt-2'
                  />
                )}
                {errors.purposeOfVisit && (
                  <p className='text-destructive text-sm'>
                    {errors.purposeOfVisit.message}
                  </p>
                )}
              </div>

              {/* Project Description */}
              <div className='space-y-2'>
                <Label htmlFor='projectDescription'>
                  Please provide a brief description of your intended project or
                  activity (max 150 words) *
                </Label>
                <Textarea
                  id='projectDescription'
                  {...register('projectDescription')}
                  placeholder="Briefly share your idea, project, or goal. You may include what you're trying to build, the problem you're solving, or the outcome you hope to achieve."
                  rows={4}
                  className='resize-none'
                />
                {errors.projectDescription && (
                  <p className='text-destructive text-sm'>
                    {errors.projectDescription.message}
                  </p>
                )}
              </div>

              {/* Discovery Source */}
              <div className='space-y-3'>
                <Label>How did you hear about T-Works? *</Label>
                <RadioGroup
                  value={watch('discoverySource')}
                  onValueChange={(value) =>
                    setValue('discoverySource', value as any)
                  }
                >
                  {discoveryOptions.map((option) => (
                    <div
                      key={option.value}
                      className='flex items-center space-x-2'
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={`discovery-${option.value}`}
                      />
                      <Label htmlFor={`discovery-${option.value}`}>
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {selectedDiscovery === 'OTHER' && (
                  <Input
                    {...register('otherSource')}
                    placeholder='Please specify'
                    className='mt-2'
                  />
                )}
                {errors.discoverySource && (
                  <p className='text-destructive text-sm'>
                    {errors.discoverySource.message}
                  </p>
                )}
              </div>

              {/* Disclaimer */}
              <Alert>
                <AlertCircle className='h-4 w-4' />
                <AlertDescription className='text-sm'>
                  The information collected through this form is intended solely
                  for the purpose of understanding your project requirements and
                  assessing feasibility. Submission of this form does not
                  guarantee project acceptance or immediate engagement. All
                  details shared will be kept confidential and used only by our
                  internal team for evaluation and follow-up. By submitting this
                  form, you acknowledge and agree to this process.
                </AlertDescription>
              </Alert>

              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='disclaimer'
                  checked={watch('disclaimerAgreed')}
                  onCheckedChange={(checked) =>
                    setValue('disclaimerAgreed', checked as boolean)
                  }
                />
                <Label htmlFor='disclaimer'>
                  I agree to the above disclaimer *
                </Label>
              </div>
              {errors.disclaimerAgreed && (
                <p className='text-destructive text-sm'>
                  {errors.disclaimerAgreed.message}
                </p>
              )}

              {/* Submit Button */}
              <Button type='submit' className='w-full' disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit & Continue'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
