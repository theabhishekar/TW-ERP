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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, X } from 'lucide-react';

interface CRMIntakeData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  organizationName?: string;
  shippingAddress?: string;
  billingAddress?: string;
  gst?: string;
  userType: string;
  otherUserType?: string;
  projectDescription: string;
  discoverySource: string;
  otherSource?: string;
  disclaimerAgreed: boolean;
  agreedAt?: string;
  createdAt: string;
  updatedAt: string;
  zohoContactId?: string;
}

interface CRMViewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CRMViewModal({ isOpen, onClose }: CRMViewModalProps) {
  const [crmData, setCrmData] = useState<CRMIntakeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCRMData();
    }
  }, [isOpen]);

  const fetchCRMData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/crm-intake');
      if (!response.ok) {
        throw new Error('Failed to fetch CRM data');
      }
      const result = await response.json();
      setCrmData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatUserType = (userType: string, otherUserType?: string) => {
    if (userType === 'OTHER' && otherUserType) {
      return otherUserType;
    }
    return userType.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const formatDiscoverySource = (source: string, otherSource?: string) => {
    if (source === 'OTHER' && otherSource) {
      return otherSource;
    }
    return source.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className='max-h-[90vh] max-w-4xl overflow-y-auto'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <FileText className='h-5 w-5 text-blue-500' />
              Loading CRM Form
            </DialogTitle>
          </DialogHeader>
          <div className='flex items-center justify-center py-8'>
            <div className='text-center'>
              <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
              <p className='text-muted-foreground'>Loading CRM form data...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !crmData) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className='max-w-4xl'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <FileText className='h-5 w-5 text-red-500' />
              Error Loading CRM Form
            </DialogTitle>
          </DialogHeader>
          <div className='py-4'>
            <p className='text-muted-foreground'>
              {error ||
                'No CRM intake data found. Please complete your profile first.'}
            </p>
          </div>
          <div className='flex justify-end'>
            <Button onClick={onClose}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-4xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <FileText className='h-5 w-5 text-blue-500' />
            CRM Intake Form
          </DialogTitle>
          <DialogDescription>
            Your submitted CRM intake form information
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6 py-4'>
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>Full Name</p>
                  <p className='text-sm'>{crmData.fullName}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-gray-600'>Email</p>
                  <p className='text-sm'>{crmData.email}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-gray-600'>Phone</p>
                  <p className='text-sm'>{crmData.phone}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Organization
                  </p>
                  <p className='text-sm'>
                    {crmData.organizationName || 'Not specified'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          {(crmData.shippingAddress ||
            crmData.billingAddress ||
            crmData.gst) && (
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Address Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {crmData.shippingAddress && (
                  <div>
                    <p className='mb-1 text-sm font-medium text-gray-600'>
                      Shipping Address
                    </p>
                    <p className='text-sm leading-relaxed whitespace-pre-line text-gray-700'>
                      {crmData.shippingAddress}
                    </p>
                  </div>
                )}
                {crmData.billingAddress && (
                  <div>
                    <p className='mb-1 text-sm font-medium text-gray-600'>
                      Billing Address
                    </p>
                    <p className='text-sm leading-relaxed whitespace-pre-line text-gray-700'>
                      {crmData.billingAddress}
                    </p>
                  </div>
                )}
                {crmData.gst && (
                  <div>
                    <p className='mb-1 text-sm font-medium text-gray-600'>
                      GST Number
                    </p>
                    <p className='text-sm text-gray-700'>{crmData.gst}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* User Type */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>User Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant='secondary' className='text-sm'>
                {formatUserType(crmData.userType, crmData.otherUserType)}
              </Badge>
            </CardContent>
          </Card>

          {/* Project Description - Hidden */}
          <Card className='hidden'>
            <CardHeader>
              <CardTitle className='text-lg'>Project Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm leading-relaxed text-gray-700'>
                {crmData.projectDescription}
              </p>
            </CardContent>
          </Card>

          {/* Discovery Source */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>
                How did you hear about T-Works?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant='secondary' className='text-sm'>
                {formatDiscoverySource(
                  crmData.discoverySource,
                  crmData.otherSource
                )}
              </Badge>
            </CardContent>
          </Card>

          {/* Submission Details */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Submission Details</CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Submitted On
                  </p>
                  <p className='text-sm'>
                    {new Date(crmData.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Last Updated
                  </p>
                  <p className='text-sm'>
                    {new Date(crmData.updatedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <div>
                <p className='text-sm font-medium text-gray-600'>
                  Disclaimer Agreed
                </p>
                <Badge
                  variant={crmData.disclaimerAgreed ? 'default' : 'destructive'}
                >
                  {crmData.disclaimerAgreed ? 'Yes' : 'No'}
                </Badge>
                {crmData.disclaimerAgreed && crmData.agreedAt && (
                  <p className='mt-1 text-xs text-gray-500'>
                    Agreed on {new Date(crmData.agreedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Zoho CRM Contact ID */}
          {crmData.zohoContactId && (
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Zoho CRM Contact</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <p className='mb-2 text-sm font-medium text-gray-600'>
                    Contact ID
                  </p>
                  <div className='flex items-center gap-2'>
                    <code className='rounded bg-gray-100 px-2 py-1 text-sm dark:bg-gray-800'>
                      {crmData.zohoContactId}
                    </code>
                    <a
                      href={`https://one.zoho.in/zohoone/tworksfoundation/home/cxapp/crm/org600388135841/tab/Contacts/${crmData.zohoContactId}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-sm text-blue-600 underline hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300'
                    >
                      View in Zoho CRM
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className='flex justify-end border-t pt-4'>
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
