// @ts-nocheck
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { showToast } from '@/lib/toast';

interface AddOrderUpdateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  orderId: string;
  orderType: string;
}

export default function AddOrderUpdateDialog({
  isOpen,
  onClose,
  onSuccess,
  orderId,
  orderType
}: AddOrderUpdateDialogProps) {
  const [driveLink, setDriveLink] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!driveLink.trim() || !comment.trim()) {
      showToast.error(
        'Missing fields',
        'Both drive link and comment are required'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/order-updates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId,
          orderType,
          driveLink: driveLink.trim(),
          comment: comment.trim()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to add update');
      }

      showToast.success(
        'Update added',
        'New update has been saved successfully'
      );
      setDriveLink('');
      setComment('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding update:', error);
      showToast.error('Failed to add update', 'Please try again');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setDriveLink('');
    setComment('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Add New Update</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <Label htmlFor='driveLink'>Drive Link *</Label>
            <Input
              id='driveLink'
              type='url'
              value={driveLink}
              onChange={(e) => setDriveLink(e.target.value)}
              placeholder='https://drive.google.com/...'
              required
            />
          </div>
          <div>
            <Label htmlFor='comment'>Comment *</Label>
            <Textarea
              id='comment'
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder='Add your comments about this update...'
              rows={3}
              required
            />
          </div>
          <div className='flex justify-end space-x-2'>
            <Button type='button' variant='outline' onClick={handleClose}>
              Cancel
            </Button>
            <Button type='submit' disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Update'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
