// @ts-nocheck
'use client';
// Updated with exact role names as requested
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import {
  User,
  Rocket,
  Building2,
  GraduationCap,
  ShoppingCart,
  MoreHorizontal
} from 'lucide-react';

interface ProfileCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (profileData: ProfileData) => void;
  journeyType: 'PD' | 'FAB_PRO';
}

export interface ProfileData {
  role: 'individual' | 'startup' | 'industry' | 'academia' | 'vendor' | 'other';
  customRole?: string;
  organizationName: string;
}

const roleOptions = [
  {
    value: 'individual',
    label: 'indiviual',
    description: 'Individual',
    icon: User,
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100'
  },
  {
    value: 'startup',
    label: 'Startup',
    description: 'Startup',
    icon: Rocket,
    color: 'bg-green-50 border-green-200 hover:bg-green-100'
  },
  {
    value: 'industry',
    label: 'Industry / Corporation',
    description: 'Industry / Corporation',
    icon: Building2,
    color: 'bg-purple-50 border-purple-200 hover:bg-purple-100'
  },
  {
    value: 'academia',
    label: 'Academia / University',
    description: 'Academia / University',
    icon: GraduationCap,
    color: 'bg-orange-50 border-orange-200 hover:bg-orange-100'
  },
  {
    value: 'vendor',
    label: 'Vendor',
    description: 'Service providers & suppliers',
    icon: ShoppingCart,
    color: 'bg-cyan-50 border-cyan-200 hover:bg-cyan-100'
  },
  {
    value: 'other',
    label: 'Other:',
    description: 'Others',
    icon: MoreHorizontal,
    color: 'bg-gray-50 border-gray-200 hover:bg-gray-100'
  }
];

export default function ProfileCompletionModal({
  isOpen,
  onClose,
  onComplete,
  journeyType
}: ProfileCompletionModalProps) {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [customRole, setCustomRole] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [errors, setErrors] = useState<{
    role?: string;
    organization?: string;
  }>({});

  const handleSubmit = () => {
    const newErrors: { role?: string; organization?: string } = {};

    if (!selectedRole) {
      newErrors.role = 'Please select your role/designation';
    }

    if (!organizationName.trim()) {
      newErrors.organization = 'Please enter your organization/company name';
    }

    if (selectedRole === 'other' && !customRole.trim()) {
      newErrors.role = 'Please specify your custom role';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const profileData: ProfileData = {
        role: selectedRole as ProfileData['role'],
        organizationName: organizationName.trim(),
        ...(selectedRole === 'other' && { customRole: customRole.trim() })
      };

      onComplete(profileData);
    }
  };

  const handleClose = () => {
    setSelectedRole('');
    setCustomRole('');
    setOrganizationName('');
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='max-h-[95vh] w-[95vw] max-w-6xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='text-center text-2xl font-bold'>
            Complete Your Profile
          </DialogTitle>
          <DialogDescription className='text-center text-lg'>
            To continue with{' '}
            {journeyType === 'PD'
              ? 'Product Development'
              : 'Fabrication & Manufacturing'}
            , please complete your profile with the following details
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-8 py-6'>
          {/* Role Selection */}
          <div>
            <Label className='mb-4 block text-base font-semibold'>
              Role / Designation / I am <span className='text-red-500'>*</span>
            </Label>
            <p className='mb-4 text-sm text-gray-600'>
              You can say that you are an individual as well
            </p>

            <RadioGroup
              value={selectedRole}
              onValueChange={setSelectedRole}
              className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
            >
              {roleOptions.map((option: any) => {
                const IconComponent = option.icon;
                return (
                  <div key={option.value} className='relative'>
                    <RadioGroupItem
                      value={option.value}
                      id={option.value}
                      className='sr-only'
                    />
                    <Label
                      htmlFor={option.value}
                      className='block cursor-pointer'
                    >
                      <Card
                        className={`border-2 transition-all duration-200 ${
                          selectedRole === option.value
                            ? 'border-blue-500 ring-2 ring-blue-500'
                            : 'border-gray-200 hover:border-gray-300'
                        } ${option.color} `}
                      >
                        <CardContent className='p-8 text-center'>
                          <div className='flex flex-col items-center space-y-4'>
                            <div
                              className={`rounded-full p-5 ${
                                selectedRole === option.value
                                  ? 'bg-blue-100 text-blue-600'
                                  : 'bg-white text-gray-600'
                              } `}
                            >
                              <IconComponent size={40} />
                            </div>
                            <div>
                              <h3 className='text-lg font-semibold'>
                                {option.label}
                              </h3>
                              <p className='text-sm text-gray-600'>
                                {option.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>

            {selectedRole === 'other' && (
              <div className='mt-4'>
                <Label htmlFor='customRole' className='text-sm font-medium'>
                  Please specify your role
                </Label>
                <Input
                  id='customRole'
                  placeholder='Enter your custom role/designation'
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className='mt-1'
                />
              </div>
            )}

            {errors.role && (
              <p className='mt-2 text-sm text-red-500'>{errors.role}</p>
            )}
          </div>

          {/* Organization Name */}
          <div>
            <Label
              htmlFor='organizationName'
              className='mb-2 block text-base font-semibold'
            >
              Organization / Company / University Name{' '}
              <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='organizationName'
              placeholder='Enter your organization, company, or university name'
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className='text-base'
            />
            {errors.organization && (
              <p className='mt-2 text-sm text-red-500'>{errors.organization}</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex justify-end space-x-3 border-t pt-4'>
          <Button variant='outline' onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className='bg-blue-600 hover:bg-blue-700'
          >
            Continue to{' '}
            {journeyType === 'PD'
              ? 'Product Development'
              : 'Fabrication & Manufacturing'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
