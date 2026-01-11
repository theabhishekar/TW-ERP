// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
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
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { showToast } from '@/lib/toast';

const userTypeOptions = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'STARTUP', label: 'Startup' },
  { value: 'INDUSTRY_CORPORATION', label: 'Industry / Corporation' },
  { value: 'ACADEMIA_UNIVERSITY', label: 'Academia / University' },
  { value: 'VENDOR', label: 'Vendor' },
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

export default function CRMIntakeClient() {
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
      projectDescription: ''
    }
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          const user = data.user;

          // Pre-populate form fields if user data exists
          const fullName =
            user.firstName && user.lastName
              ? `${user.firstName} ${user.lastName}`
              : user.firstName || user.lastName || '';

          if (fullName) setValue('fullName', fullName);
          if (user.email) setValue('email', user.email);

          // Pre-populate existing CRM data if updating
          if (user.crmIntake) {
            const crm = user.crmIntake;
            setValue('userType', crm.userType);
            setValue('fullName', crm.fullName);
            setValue('email', crm.email);
            setValue('phone', crm.phone);
            setValue('organizationName', crm.organizationName || '');
            setValue('gst', crm.gst || '');
            setValue('billingAddress', crm.billingAddress);
            setValue('shippingAddress', crm.shippingAddress);
            setValue('discoverySource', crm.discoverySource);
            setValue('otherUserType', crm.otherUserType || '');
            setValue('otherSource', crm.otherSource || '');
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [setValue]);

  const selectedUserType = watch('userType');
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
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', errorData);
        throw new Error(errorData.error || 'Failed to submit form');
      }

      const result = await response.json();
      console.log('Form submitted successfully:', result);

      // Dispatch event to refresh user data in other components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('crmIntakeCompleted'));
      }

      // Disable update permission after successful update
      if (result.data && result.data.canUpdate) {
        await fetch('/api/crm-intake/disable-update', {
          method: 'POST'
        });
      }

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
          router.push('/dashboard/profile');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showToast.error(
        'Failed to submit form',
        'Please check your information and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='min-h-screen overflow-y-auto'>
      <div className='container mx-auto px-4 py-10'>
        <Card className='mx-auto max-w-3xl'>
          <CardHeader>
            <div className='mb-6 flex items-center space-x-4'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => router.back()}
                className='flex items-center justify-center p-2'
              >
                <ArrowLeft className='h-4 w-4' />
              </Button>
              <div>
                <CardTitle>CRM Intake Form</CardTitle>
                <CardDescription>
                  Your responses will ensure we connect you with the right team
                  and make your experience at T-Works meaningful and productive.
                </CardDescription>
              </div>
            </div>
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
                  {userTypeOptions.map((option: any) => (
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
                    placeholder=''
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
                    placeholder=''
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
                    placeholder=''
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
                    placeholder=''
                  />
                </div>
              </div>

              {/* GST Information - Conditional */}
              {(selectedUserType === 'STARTUP' ||
                selectedUserType === 'INDUSTRY_CORPORATION') && (
                <div className='space-y-2'>
                  <Label htmlFor='gst'>GST Number *</Label>
                  <Textarea
                    id='gst'
                    {...register('gst')}
                    placeholder='Enter your GST number'
                    rows={2}
                    className='resize-none'
                  />
                  {errors.gst && (
                    <p className='text-destructive text-sm'>
                      {errors.gst.message}
                    </p>
                  )}
                </div>
              )}

              {/* Address Information */}
              <div className='grid grid-cols-1 gap-4'>
                <div className='space-y-2'>
                  <Label htmlFor='billingAddress'>Billing Address *</Label>
                  <Textarea
                    id='billingAddress'
                    {...register('billingAddress')}
                    placeholder=''
                    rows={3}
                    className='resize-none'
                  />
                  {errors.billingAddress && (
                    <p className='text-destructive text-sm'>
                      {errors.billingAddress.message}
                    </p>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='shippingAddress'>Shipping Address *</Label>
                  <Textarea
                    id='shippingAddress'
                    {...register('shippingAddress')}
                    placeholder=''
                    rows={3}
                    className='resize-none'
                  />
                  {errors.shippingAddress && (
                    <p className='text-destructive text-sm'>
                      {errors.shippingAddress.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Project Description - Hidden */}
              <div className='hidden'>
                <Label htmlFor='projectDescription'>
                  Please provide a brief description of your intended project or
                  activity (max 150 words)
                </Label>
                <Textarea
                  id='projectDescription'
                  {...register('projectDescription')}
                  placeholder="Briefly share your idea, project, or goal. You may include what you're trying to build, the problem you're solving, or the outcome you hope to achieve."
                  rows={4}
                  className='resize-none'
                  defaultValue=''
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
                  {discoveryOptions.map((option: any) => (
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
              <div className='mt-6 text-center'>
                <p className='text-white-600 text-sm'>
                  By clicking continue, you agree to our{' '}
                  <a
                    href='https://tworks.telangana.gov.in/terms-conditions'
                    className='hover:text-primary underline underline-offset-4'
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    Terms & Conditions
                  </a>{' '}
                  and{' '}
                  <a
                    href='https://tworks.telangana.gov.in/privacy-policy'
                    className='hover:text-primary underline underline-offset-4'
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>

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
