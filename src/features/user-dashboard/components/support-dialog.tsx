// @ts-nocheck
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { PDProject, FabProOrder } from '@/types/dashboard';

interface SupportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: PDProject | FabProOrder | null;
  type: 'project' | 'order';
}

export function SupportDialog({
  open,
  onOpenChange,
  record,
  type
}: SupportDialogProps) {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim() || !record) return;

    setIsSubmitting(true);
    try {
      const recordId =
        type === 'project'
          ? (record as PDProject).projectId
          : (record as FabProOrder).orderId;

      const recordName =
        type === 'project'
          ? (record as PDProject).projectName
          : (record as FabProOrder).orderName;

      const response = await fetch('/api/support-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: `Support for ${type === 'project' ? 'Project' : 'Order'}: ${recordName}`,
          description: message,
          priority: 'MEDIUM',
          category: type === 'project' ? 'Project Support' : 'Order Support',
          relatedId: recordId,
          relatedType: type
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setMessage('');
        onOpenChange(false);

        toast.success(
          'Support request submitted successfully! Our team will get back to you soon.'
        );
      } else {
        throw new Error(result.error || 'Failed to submit support request');
      }
    } catch (error: any) {
      console.error('Failed to submit support request:', error);
      toast.error(error.message || 'Failed to submit support request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!record) return null;

  const getStatusColor = (status: string) => {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>Support Request</DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <h4 className='font-medium'>Record Details</h4>
            <div className='bg-muted space-y-2 rounded-lg p-3'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground text-sm'>
                  {type === 'project' ? 'Project ID:' : 'Order ID:'}
                </span>
                <span className='text-sm font-medium'>
                  {type === 'project'
                    ? (record as PDProject).projectId
                    : (record as FabProOrder).orderId}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground text-sm'>Name:</span>
                <span className='text-sm font-medium'>
                  {type === 'project'
                    ? (record as PDProject).projectName
                    : (record as FabProOrder).orderName}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground text-sm'>Status:</span>
                <Badge
                  variant='outline'
                  className={getStatusColor(record.status)}
                >
                  {record.status}
                </Badge>
              </div>
            </div>
          </div>

          <div className='space-y-2'>
            <label htmlFor='message' className='text-sm font-medium'>
              Your Message
            </label>
            <Textarea
              id='message'
              placeholder='Describe your issue or question...'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!message.trim() || isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
