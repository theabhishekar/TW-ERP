// @ts-nocheck
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle, User } from 'lucide-react';

interface CRMIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  journeyType: 'PD' | 'FAB_PRO';
}

export default function CRMIntakeModal({
  isOpen,
  onClose,
  onComplete,
  journeyType
}: CRMIntakeModalProps) {
  const journeyName =
    journeyType === 'PD'
      ? 'Product Development'
      : 'Fabrication & Manufacturing';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <AlertCircle className='h-5 w-5 text-orange-500' />
            Complete Your Profile First
          </DialogTitle>
          <DialogDescription>
            To access the {journeyName} journey, you need to complete your
            profile information first.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col space-y-4 py-4'>
          <div className='flex items-center gap-3 rounded-lg border p-4'>
            <User className='h-8 w-8 text-blue-500' />
            <div>
              <h4 className='font-semibold'>Profile Information Required</h4>
              <p className='text-muted-foreground text-sm'>
                We need some basic information about you and your project to
                provide the best service.
              </p>
            </div>
          </div>

          <div className='text-muted-foreground text-sm'>
            <p>The profile form includes:</p>
            <ul className='mt-2 list-inside list-disc space-y-1'>
              <li>Contact information</li>
              <li>Organization details</li>
              <li>Project requirements</li>
              <li>Intended use case</li>
            </ul>
          </div>
        </div>

        <div className='flex justify-end space-x-3'>
          <Button variant='outline' onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onComplete}
            className='bg-blue-600 hover:bg-blue-700'
          >
            Complete Profile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
