// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { User, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { showToast } from '@/lib/toast';

interface ProfileUpdateRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    crmIntake?: {
      organizationName?: string;
      userType: string;
    };
  };
  reviewedBy?: {
    firstName?: string;
    lastName?: string;
  };
}

export default function CRMUpdateRequestsPage() {
  const [requests, setRequests] = useState<ProfileUpdateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<ProfileUpdateRequest | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/admin/profile-update-requests');
      if (response.ok) {
        const data = await response.json();
        setRequests(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    setProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/profile-update-requests/${requestId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'approve' })
        }
      );

      if (response.ok) {
        await fetchRequests();
        showToast.success(
          'Request approved successfully!',
          'The user can now update their profile.'
        );
      } else {
        showToast.error(
          'Failed to approve request',
          'Please try again or contact support.'
        );
      }
    } catch (error) {
      console.error('Error approving request:', error);
      showToast.error(
        'Failed to approve request',
        'An unexpected error occurred.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) return;

    setProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/profile-update-requests/${selectedRequest.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'reject',
            rejectionReason: rejectionReason.trim()
          })
        }
      );

      if (response.ok) {
        await fetchRequests();
        setShowRejectDialog(false);
        setSelectedRequest(null);
        setRejectionReason('');
        showToast.success(
          'Request rejected successfully!',
          'The user has been notified of the rejection.'
        );
      } else {
        showToast.error(
          'Failed to reject request',
          'Please try again or contact support.'
        );
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      showToast.error(
        'Failed to reject request',
        'An unexpected error occurred.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant='outline'>Pending</Badge>;
      case 'APPROVED':
        return <Badge className='bg-green-100 text-green-800'>Approved</Badge>;
      case 'REJECTED':
        return <Badge variant='destructive'>Rejected</Badge>;
      default:
        return <Badge variant='outline'>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <div className='flex items-center justify-center py-8'>
          <div className='text-center'>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className='flex-1 space-y-4 p-8 pt-6'>
      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight'>
          CRM Update Requests
        </h2>
      </div>

      <div className='grid gap-4'>
        {requests.length === 0 ? (
          <Card>
            <CardContent className='flex flex-col items-center justify-center py-8'>
              <p className='text-muted-foreground'>
                No profile update requests found.
              </p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request: any) => (
            <Card key={request.id}>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <CardTitle className='flex items-center gap-2'>
                    <User className='h-5 w-5' />
                    {request.user.firstName} {request.user.lastName}
                  </CardTitle>
                  {getStatusBadge(request.status)}
                </div>
                <CardDescription>
                  {request.user.email} •{' '}
                  {request.user.crmIntake?.organizationName ||
                    'No organization'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='text-muted-foreground flex items-center gap-2 text-sm'>
                    <Calendar className='h-4 w-4' />
                    Requested:{' '}
                    {new Date(request.requestedAt).toLocaleDateString()}
                  </div>

                  {request.status === 'PENDING' && (
                    <div className='flex gap-2'>
                      <Button
                        onClick={() => handleApprove(request.id)}
                        disabled={processing}
                        className='bg-green-600 hover:bg-green-700'
                      >
                        <CheckCircle className='mr-2 h-4 w-4' />
                        Approve
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowRejectDialog(true);
                        }}
                        disabled={processing}
                        variant='destructive'
                      >
                        <XCircle className='mr-2 h-4 w-4' />
                        Reject
                      </Button>
                    </div>
                  )}

                  {request.status === 'REJECTED' && request.rejectionReason && (
                    <div className='rounded-md bg-red-50 p-3'>
                      <p className='text-sm text-red-800'>
                        <strong>Rejection Reason:</strong>{' '}
                        {request.rejectionReason}
                      </p>
                    </div>
                  )}

                  {request.reviewedAt && request.reviewedBy && (
                    <div className='text-muted-foreground text-sm'>
                      Reviewed by {request.reviewedBy.firstName}{' '}
                      {request.reviewedBy.lastName} on{' '}
                      {new Date(request.reviewedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Profile Update Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this profile update request.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='reason'>Rejection Reason</Label>
              <Textarea
                id='reason'
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder='Enter the reason for rejection...'
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => {
                setShowRejectDialog(false);
                setRejectionReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={!rejectionReason.trim() || processing}
              variant='destructive'
            >
              {processing ? 'Rejecting...' : 'Reject Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
