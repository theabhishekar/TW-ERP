// @ts-nocheck
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Clock } from 'lucide-react';
import { ProjectStatus } from '@/types/dashboard';

interface StatusUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: ProjectStatus;
  onStatusUpdate: (newStatus: ProjectStatus) => void;
  itemName: string;
  userRole?: string;
}

const statusStages: ProjectStatus[] = [
  'RFQ Submitted',
  'Quote Submitted',
  'Payment Pending',
  'Fabrication',
  'Complete',
  'Closed'
];

const getStatusColor = (status: ProjectStatus) => {
  switch (status) {
    case 'RFQ Submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Quote Submitted':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Payment Pending':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Fabrication':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Complete':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'Closed':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function StatusUpdateModal({
  isOpen,
  onClose,
  currentStatus,
  onStatusUpdate,
  itemName,
  userRole = 'CLIENT'
}: StatusUpdateModalProps) {
  const currentIndex = statusStages.indexOf(currentStatus);
  const canUpdateStatus =
    userRole === 'ADMIN' ||
    userRole === 'MANAGER' ||
    userRole === 'INTERNAL_USER';

  const handleStatusClick = (status: ProjectStatus) => {
    if (!canUpdateStatus || status === currentStatus) return;

    const statusIndex = statusStages.indexOf(status);

    // INTERNAL users can only move forward
    if (userRole === 'INTERNAL_USER' && statusIndex < currentIndex) {
      return;
    }

    onStatusUpdate(status);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader>
          <DialogTitle className='text-xl font-bold'>
            Status Update - {itemName}
          </DialogTitle>
          <DialogDescription>
            Current status and available actions
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6 py-4'>
          {/* Current Status */}
          <Card>
            <CardContent className='p-6'>
              <div className='mb-4 flex items-center gap-3'>
                <CheckCircle className='h-5 w-5 text-green-600' />
                <h3 className='text-lg font-semibold'>Current Status</h3>
              </div>
              <Badge
                variant='outline'
                className={`px-3 py-1 text-sm ${getStatusColor(currentStatus)}`}
              >
                {currentStatus}
              </Badge>
            </CardContent>
          </Card>

          {/* Status Progress */}
          <Card>
            <CardContent className='p-6'>
              <h3 className='mb-2 flex items-center gap-2 text-lg font-semibold'>
                <Clock className='h-5 w-5' />
                Progress Timeline
              </h3>
              {canUpdateStatus && (
                <p className='mb-4 text-sm text-blue-600'>
                  Click on any stage to update the project status
                  {userRole === 'INTERNAL_USER' && ' (forward only)'}
                </p>
              )}
              <div className='space-y-3'>
                {statusStages.map((status, index) => {
                  const isCompleted = index <= currentIndex;
                  const isCurrent = status === currentStatus;
                  const statusIndex = statusStages.indexOf(status);
                  const canClickStatus =
                    canUpdateStatus &&
                    status !== currentStatus &&
                    (userRole !== 'INTERNAL_USER' ||
                      statusIndex > currentIndex);
                  const isClickable = canClickStatus;

                  return (
                    <div key={status} className='flex items-center gap-3'>
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                          isCompleted
                            ? 'border-green-500 bg-green-500'
                            : 'border-gray-300 bg-gray-200'
                        } `}
                      >
                        {isCompleted && (
                          <CheckCircle className='h-3 w-3 text-white' />
                        )}
                      </div>
                      <Badge
                        variant={isCurrent ? 'default' : 'outline'}
                        className={`${isCurrent ? getStatusColor(status) : 'text-gray-600'} ${isCompleted && !isCurrent ? 'bg-gray-100 text-gray-500' : ''} ${isClickable ? 'cursor-pointer transition-colors hover:border-blue-300 hover:bg-blue-50' : ''}`}
                        onClick={() => handleStatusClick(status)}
                      >
                        {status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className='flex justify-end space-x-3 border-t pt-4'>
          <Button variant='outline' onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
