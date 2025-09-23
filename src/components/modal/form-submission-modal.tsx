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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { PDProject, FabProOrder } from '@/types/dashboard';

interface FormSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: PDProject | FabProOrder | null;
  type: 'PD' | 'FAB_PRO';
}

export default function FormSubmissionModal({
  isOpen,
  onClose,
  data,
  type
}: FormSubmissionModalProps) {
  if (!data) return null;

  const renderPDProjectDetails = (project: PDProject) => (
    <div className='space-y-6'>
      {/* Project Information */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle className='h-5 w-5' />
            Project Information
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <h4 className='mb-1 font-medium text-gray-600'>
              Project Title / Name
            </h4>
            <p className='text-gray-900'>{project.projectName}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>
              Brief Overview (1/150 words)
            </h4>
            <p className='text-gray-900'>
              {project.briefOverview || 'No overview provided'}
            </p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>
              Application / Use Case
            </h4>
            <p className='text-gray-900'>
              {project.applicationUseCase || 'No use case provided'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Team & Experience */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle className='h-5 w-5' />
            Team & Experience
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <h4 className='mb-1 font-medium text-gray-600'>
              Organization / Team Name
            </h4>
            <p className='text-gray-900'>{project.customerName}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Project Duration</h4>
            <p className='text-gray-900'>{project.projectDuration}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Project ID</h4>
            <p className='text-gray-900'>{project.projectId}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Start Date</h4>
            <p className='text-gray-900'>
              {new Date(project.startDate).toLocaleDateString()}
            </p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Due Date</h4>
            <p className='text-gray-900'>
              {new Date(project.dueDate).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFabProOrderDetails = (order: FabProOrder) => (
    <div className='space-y-6'>
      {/* Order Information */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle className='h-5 w-5' />
            Order Information
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Order Name</h4>
            <p className='text-gray-900'>{order.orderName}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Order ID</h4>
            <p className='text-gray-900'>{order.orderId}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Quantity</h4>
            <p className='text-gray-900'>{order.quantity}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Material Type</h4>
            <p className='text-gray-900'>{order.materialType}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Process Flow</h4>
            <p className='text-gray-900'>{order.processFlow}</p>
          </div>
        </CardContent>
      </Card>

      {/* Customer & Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle className='h-5 w-5' />
            Customer & Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Customer Name</h4>
            <p className='text-gray-900'>{order.customerName}</p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Start Date</h4>
            <p className='text-gray-900'>
              {new Date(order.startDate).toLocaleDateString()}
            </p>
          </div>

          <div>
            <h4 className='mb-1 font-medium text-gray-600'>Due Date</h4>
            <p className='text-gray-900'>
              {new Date(order.dueDate).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] w-[95vw] max-w-4xl overflow-y-auto'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <Button
              variant='outline'
              size='sm'
              onClick={onClose}
              className='flex items-center gap-2'
            >
              <ArrowLeft className='h-4 w-4' />
              Back to Edit
            </Button>
            <div>
              <DialogTitle className='text-2xl font-bold'>
                Review Your Submission
              </DialogTitle>
              <DialogDescription className='text-base'>
                Please review your answers before final submission
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='py-4'>
          {type === 'PD'
            ? renderPDProjectDetails(data as PDProject)
            : renderFabProOrderDetails(data as FabProOrder)}
        </div>

        {/* Action Buttons */}
        <div className='flex justify-end space-x-3 border-t pt-4'>
          <Button variant='outline' onClick={onClose}>
            Close
          </Button>
          <Button className='bg-blue-600 hover:bg-blue-700' onClick={onClose}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
