// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, Clock, ArrowRight, User } from 'lucide-react';

import { showToast } from '@/lib/toast';
// Prisma ProjectStatus enum values
type ProjectStatus =
  | 'RFQ_SUBMITTED'
  | 'QUOTE_SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'FABRICATION'
  | 'COMPLETE'
  | 'CLOSED';

interface StatusTransition {
  id: string;
  fromStatus: ProjectStatus | null;
  toStatus: ProjectStatus;
  notes: string | null;
  createdAt: string;
  changedBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    role: string;
  };
}

interface EnhancedStatusUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: ProjectStatus;
  projectId: string;
  onStatusUpdate: (newStatus: ProjectStatus) => void;
  projectName: string;
  userRole?: string;
}

const statusStages: ProjectStatus[] = [
  'RFQ_SUBMITTED',
  'QUOTE_SUBMITTED',
  'PAYMENT_PENDING',
  'FABRICATION',
  'COMPLETE',
  'CLOSED'
];

const statusLabels = {
  RFQ_SUBMITTED: 'RFQ Submitted',
  QUOTE_SUBMITTED: 'Quote Submitted',
  PAYMENT_PENDING: 'Payment Pending',
  FABRICATION: 'Fabrication',
  COMPLETE: 'Complete',
  CLOSED: 'Closed'
};

const getStatusColor = (status: ProjectStatus) => {
  switch (status) {
    case 'RFQ_SUBMITTED':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'QUOTE_SUBMITTED':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'PAYMENT_PENDING':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'FABRICATION':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'COMPLETE':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'CLOSED':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function EnhancedStatusUpdateModal({
  isOpen,
  onClose,
  currentStatus,
  projectId,
  onStatusUpdate,
  projectName,
  userRole = 'CLIENT'
}: EnhancedStatusUpdateModalProps) {
  const [statusTransitions, setStatusTransitions] = useState<
    StatusTransition[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState('');

  const currentIndex = statusStages.indexOf(currentStatus);
  const canMoveToNext =
    currentIndex < statusStages.length - 1 &&
    (userRole === 'ADMIN' || userRole === 'MANAGER');
  const nextStatus = canMoveToNext ? statusStages[currentIndex + 1] : null;

  useEffect(() => {
    if (isOpen) {
      fetchStatusTransitions();
    }
  }, [isOpen, projectId]);

  const fetchStatusTransitions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/transitions`);
      if (response.ok) {
        const transitions = await response.json();
        setStatusTransitions(transitions);
      }
    } catch (error) {
      console.error('Failed to fetch status transitions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMoveToNext = async () => {
    if (!nextStatus) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: nextStatus,
          notes: notes.trim() || null
        })
      });

      if (response.ok) {
        onStatusUpdate(nextStatus);
        await fetchStatusTransitions(); // Refresh transitions
        setNotes('');
      } else {
        const error = await response.json();
        showToast.error(
          'Failed to update status',
          error.error || 'Please try again later.'
        );
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      showToast.error(
        'Failed to update status',
        'An unexpected error occurred.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const getTransitionForStatus = (status: ProjectStatus) => {
    return statusTransitions.find((t) => t.toStatus === status);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-3xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='text-xl font-bold'>
            Status Update - {projectName}
          </DialogTitle>
          <DialogDescription>
            Current status and progress timeline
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
                {statusLabels[currentStatus]}
              </Badge>
            </CardContent>
          </Card>

          {/* Status Progress */}
          <Card>
            <CardContent className='p-6'>
              <h3 className='mb-4 flex items-center gap-2 text-lg font-semibold'>
                <Clock className='h-5 w-5' />
                Progress Timeline
              </h3>

              {loading ? (
                <div className='py-4 text-center'>
                  <div className='inline-block h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600'></div>
                  <p className='mt-2 text-sm text-gray-600'>
                    Loading timeline...
                  </p>
                </div>
              ) : (
                <div className='space-y-4'>
                  {statusStages.map((status, index) => {
                    const isCompleted = index <= currentIndex;
                    const isCurrent = status === currentStatus;
                    const transition = getTransitionForStatus(status);

                    return (
                      <div
                        key={status}
                        className='flex items-start gap-4 rounded-lg border p-3'
                      >
                        <div
                          className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                            isCompleted
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-300 bg-gray-200'
                          } `}
                        >
                          {isCompleted && (
                            <CheckCircle className='h-4 w-4 text-white' />
                          )}
                        </div>

                        <div className='min-w-0 flex-1'>
                          <div className='mb-2 flex items-center gap-3'>
                            <Badge
                              variant={isCurrent ? 'default' : 'outline'}
                              className={`${isCurrent ? getStatusColor(status) : 'text-gray-600'} ${isCompleted && !isCurrent ? 'bg-gray-100 text-gray-500' : ''}`}
                            >
                              {statusLabels[status]}
                            </Badge>

                            {transition && (
                              <div className='flex items-center gap-1 text-xs text-gray-500'>
                                <User className='h-3 w-3' />
                                {transition.changedBy.firstName}{' '}
                                {transition.changedBy.lastName}
                              </div>
                            )}
                          </div>

                          {transition && (
                            <div className='text-sm text-gray-600'>
                              <div className='mb-1'>
                                <strong>Completed:</strong>{' '}
                                {formatDate(transition.createdAt)}
                              </div>
                              {transition.notes && (
                                <div className='rounded border bg-gray-50 p-2 text-xs'>
                                  <strong>Notes:</strong> {transition.notes}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Next Action - Only for Admins/Managers */}
          {canMoveToNext && (
            <Card className='border-blue-200'>
              <CardContent className='p-6'>
                <h3 className='mb-4 text-lg font-semibold text-blue-700'>
                  Move to Next Stage
                </h3>

                <div className='space-y-4'>
                  <div className='flex items-center gap-3'>
                    <Badge
                      variant='outline'
                      className={getStatusColor(nextStatus!)}
                    >
                      {statusLabels[nextStatus!]}
                    </Badge>
                    <ArrowRight className='h-4 w-4 text-gray-500' />
                    <span className='text-sm text-gray-600'>
                      Ready to advance
                    </span>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='notes'>Notes (Optional)</Label>
                    <Textarea
                      id='notes'
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder='Add any notes about this status change...'
                      rows={3}
                      className='resize-none'
                    />
                  </div>

                  <Button
                    onClick={handleMoveToNext}
                    disabled={updating}
                    className='w-full bg-blue-600 hover:bg-blue-700'
                  >
                    {updating
                      ? 'Updating...'
                      : `Move to ${statusLabels[nextStatus!]}`}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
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
