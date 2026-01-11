// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  FileText,
  Download,
  Eye,
  Plus,
  ExternalLink,
  Copy,
  Package,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateForTable } from '@/lib/format';
import { showToast } from '@/lib/toast';
import AddOrderUpdateDialog from '@/components/modal/add-order-update-dialog';

interface FabProOrderData {
  id?: string;
  orderId: string;
  orderName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  status: string;
  partName?: string;
  quantity?: string;
  materialType?: string;
  customMaterialType?: string;
  materialGrade?: string;
  requiresQC?: string;
  processFlow?: string;
  subProcess?: string;
  postProcessing?: string;
  qcNotes?: string;
  processSteps?: Array<{ id: string; step: string }>;
  selectedFiles?: {
    engineeringDesign?: { name: string; size: number; type: string } | null;
    drawing2d?: { name: string; size: number; type: string } | null;
    advanced?: { name: string; size: number; type: string } | null;
  };
  driveLinks?: {
    engineeringDesign?: string;
    drawing2d?: string;
    advanced?: string;
  };
  parts?: Array<{
    id: string;
    partName?: string;
    quantity?: string;
    materialType?: string;
    customMaterialType?: string;
    materialGrade?: string;
    requiresQC?: string;
    processFlow?: string;
    subProcess?: string;
    postProcessing?: string;
    qcNotes?: string;
    processSteps?: Array<{ id: string; step: string }>;
    driveLinks?: {
      engineeringDesign?: string | string[];
      drawing2d?: string | string[];
      advanced?: string | string[];
    };
  }>;
  briefDescription?: string;
  timeline?: string;
  budgetRange?: string;
  specialRequirements?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  organizationName?: string;
  technicalDrawings?: any[];
  cadFiles?: any[];
  referenceImages?: any[];
  materialCertificates?: any[];
  manufacturingProcess?: string[];
  qualityRequirements?: string;
  packagingRequirements?: string;
  deliveryLocation?: string;
  previousExperience?: string;
  additionalNotes?: string;
  urgencyLevel?: string;
  submittedByInternal?: boolean;
  submittedByInternalUserId?: string;
  submittedByInternalUserName?: string;
  submittedAt?: string;
}

interface FabProOrderViewProps {
  orderData: FabProOrderData;
}

export default function FabProOrderView({ orderData }: FabProOrderViewProps) {
  const [showAddUpdateDialog, setShowAddUpdateDialog] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState<any[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);

  // Debug logging
  console.log(
    'FabProOrderView - FULL orderData:',
    JSON.stringify(orderData, null, 2)
  );
  console.log('FabProOrderView - orderData.driveLinks:', orderData.driveLinks);
  console.log('FabProOrderView - orderData.parts:', orderData.parts);
  console.log('FabProOrderView - orderData keys:', Object.keys(orderData));
  if (orderData.parts) {
    orderData.parts.forEach((part, index) => {
      console.log(`Part ${index + 1} driveLinks:`, part.driveLinks);
      console.log(`Part ${index + 1} keys:`, Object.keys(part));
    });
  }

  useEffect(() => {
    fetchOrderUpdates();
  }, []);

  const fetchOrderUpdates = async () => {
    try {
      const dbId = (orderData as any).id || orderData.orderId;
      const response = await fetch(
        `/api/order-updates?orderId=${dbId}&orderType=FAB_PRO`
      );
      if (response.ok) {
        const result = await response.json();
        setOrderUpdates(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching updates:', error);
    } finally {
      setLoadingUpdates(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    return formatDateForTable(dateString);
  };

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

  const renderDriveLinkSection = (
    driveLinks: { [key: string]: string | string[] } | undefined,
    title: string
  ) => {
    if (!driveLinks) return null;

    const linkEntries = Object.entries(driveLinks).filter(([_, url]) => {
      if (typeof url === 'string') {
        return url.trim().length > 0;
      }
      if (Array.isArray(url) && url.length > 0) {
        return url.some(
          (link) => typeof link === 'string' && link.trim().length > 0
        );
      }
      return false;
    });

    if (linkEntries.length === 0) return null;

    const getLinkDisplayName = (key: string): string => {
      const displayNames: Record<string, string> = {
        engineeringDesign: 'Engineering Design File',
        drawing2d: '2D Drawing File',
        advanced: 'Advanced Documentation'
      };
      return displayNames[key] || key;
    };

    return (
      <div>
        <Label className='text-muted-foreground text-sm font-medium'>
          {title}
        </Label>
        <div className='mt-2 space-y-2'>
          {linkEntries
            .map(([key, url], index) => {
              const urls = Array.isArray(url) ? url : [url];
              return urls
                .map((singleUrl, urlIndex) => {
                  if (typeof singleUrl !== 'string' || !singleUrl.trim())
                    return null;
                  return (
                    <div
                      key={`${title}-link-${index}-${key}-${urlIndex}`}
                      className='rounded-md border p-3'
                    >
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-sm font-medium'>
                            {getLinkDisplayName(key)}{' '}
                            {urls.length > 1 ? `(${urlIndex + 1})` : ''}
                          </p>
                          <p className='text-muted-foreground text-sm'>
                            Link provided: {singleUrl.substring(0, 50)}
                            {singleUrl.length > 50 ? '...' : ''}
                          </p>
                        </div>
                        <div className='flex items-center space-x-2'>
                          <Button
                            size='sm'
                            variant='link'
                            className='h-auto p-0 text-blue-600'
                            onClick={() =>
                              window.open(
                                singleUrl,
                                '_blank',
                                'noopener,noreferrer'
                              )
                            }
                          >
                            <ExternalLink className='mr-1 h-3 w-3' />
                            View shared files
                          </Button>
                          <Button
                            size='sm'
                            variant='ghost'
                            className='h-6 w-6 p-0'
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(singleUrl);
                                showToast.success(
                                  'Copied',
                                  'Drive link copied to clipboard'
                                );
                              } catch (err) {
                                console.error('Failed to copy link:', err);
                              }
                            }}
                            title='Copy link'
                          >
                            <Copy className='h-3 w-3' />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
                .filter(Boolean);
            })
            .flat()}
        </div>
      </div>
    );
  };

  return (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Internal Submission Attribution */}
      {orderData.submittedByInternal && (
        <Card className='border-blue-200 bg-blue-50'>
          <CardContent className='p-4'>
            <div className='flex items-center gap-2'>
              <Badge
                variant='outline'
                className='border-blue-300 bg-blue-100 text-blue-800'
              >
                Internal Submission
              </Badge>
              <span className='text-sm text-blue-700'>
                This order was submitted by{' '}
                <span className='font-medium'>
                  {orderData.submittedByInternalUserName || 'Internal User'}
                </span>
                {orderData.submittedAt && (
                  <span className='text-blue-600'>
                    {' '}
                    on {formatDate(orderData.submittedAt)}
                  </span>
                )}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header */}
      <div className='mb-6'>
        <h1 className='text-3xl font-bold'>
          Review Your Fabrication & Manufacturing Submission
        </h1>
        <p className='text-muted-foreground'>Form submission details</p>
      </div>

      <div className='space-y-6'>
        {/* Order Information */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Order Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Order Name
                </Label>
                <p className='mt-1 text-sm'>
                  {orderData.orderName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Order ID
                </Label>
                <p className='mt-1 text-sm'>
                  {orderData.orderId || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Status
                </Label>
                <div className='mt-1'>
                  <Badge
                    variant='outline'
                    className={getStatusColor(orderData.status)}
                  >
                    {orderData.status}
                  </Badge>
                </div>
              </div>
              {orderData.briefDescription && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Brief Description
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.briefDescription}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Parts Details - Show multipart or single part */}
        {orderData.parts && orderData.parts.length > 0 ? (
          <div className='space-y-6'>
            <h2 className='text-xl font-semibold'>
              Parts Details ({orderData.parts.length} parts)
            </h2>
            {orderData.parts.map((part, index) => (
              <Card
                key={part.id || `part-${index}`}
                className='border-l-4 border-l-blue-500'
              >
                <CardHeader>
                  <CardTitle className='flex items-center space-x-2'>
                    <Package className='h-5 w-5 text-blue-500' />
                    <span>
                      Part {index + 1}: {part.partName || 'Unnamed Part'}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                    {/* Basic Info */}
                    <div className='space-y-3'>
                      {part.quantity && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Quantity
                          </Label>
                          <p className='mt-1 text-sm font-semibold'>
                            {part.quantity}
                          </p>
                        </div>
                      )}
                      {part.materialType && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Material Type
                          </Label>
                          <p className='mt-1 text-sm'>
                            {part.materialType === 'other'
                              ? `Other: ${part.customMaterialType || part.materialGrade || 'Not specified'}`
                              : part.materialType}
                          </p>
                        </div>
                      )}
                      {part.materialGrade && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Material Grade
                          </Label>
                          <p className='mt-1 text-sm'>{part.materialGrade}</p>
                        </div>
                      )}
                    </div>

                    {/* Process Info */}
                    <div className='space-y-3'>
                      {part.processFlow && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Process Flow
                          </Label>
                          <p className='mt-1 text-sm'>{part.processFlow}</p>
                        </div>
                      )}
                      {part.subProcess && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Sub Process
                          </Label>
                          <p className='mt-1 text-sm'>{part.subProcess}</p>
                        </div>
                      )}
                      {part.postProcessing && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Post Processing
                          </Label>
                          <p className='mt-1 text-sm'>{part.postProcessing}</p>
                        </div>
                      )}
                    </div>

                    {/* Quality & Notes */}
                    <div className='space-y-3'>
                      {part.requiresQC && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            Requires QC
                          </Label>
                          <div className='mt-1'>
                            <Badge
                              variant={
                                part.requiresQC === 'yes'
                                  ? 'default'
                                  : 'secondary'
                              }
                              className='text-xs'
                            >
                              {part.requiresQC === 'yes' ? 'Yes' : 'No'}
                            </Badge>
                          </div>
                        </div>
                      )}
                      {part.qcNotes && (
                        <div>
                          <Label className='text-muted-foreground text-sm font-medium'>
                            QC Notes
                          </Label>
                          <p className='bg-muted/50 text-foreground mt-1 rounded border p-2 text-sm'>
                            {part.qcNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Process Steps */}
                  {part.processSteps &&
                    part.processSteps.some((step) => step.step.trim()) && (
                      <div className='border-t pt-4'>
                        <Label className='text-muted-foreground flex items-center gap-2 text-sm font-medium'>
                          <Settings className='h-4 w-4' />
                          Process Steps
                        </Label>
                        <div className='mt-2 space-y-2'>
                          {part.processSteps
                            .filter((step: any) => step.step.trim())
                            .map((step, stepIndex) => (
                              <div
                                key={step.id}
                                className='flex items-start gap-2'
                              >
                                <Badge variant='outline' className='text-xs'>
                                  {stepIndex + 1}
                                </Badge>
                                <p className='text-sm'>{step.step}</p>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                  {/* Drive Links for this part */}
                  {part.driveLinks && (
                    <div className='border-t pt-4'>
                      {renderDriveLinkSection(
                        part.driveLinks,
                        'Documents and Files'
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Single Part Technical Specifications */
          (orderData.partName ||
            orderData.quantity ||
            orderData.materialType ||
            orderData.materialGrade ||
            orderData.requiresQC ||
            orderData.qcNotes) && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <CheckCircle className='h-5 w-5 text-green-500' />
                  <span>Technical Specifications</span>
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid grid-cols-1 gap-4'>
                  {orderData.partName && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        Part Name
                      </Label>
                      <p className='mt-1 text-sm'>{orderData.partName}</p>
                    </div>
                  )}
                  {orderData.quantity && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        Quantity
                      </Label>
                      <p className='mt-1 text-sm'>{orderData.quantity}</p>
                    </div>
                  )}
                  {orderData.materialType && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        Material Type
                      </Label>
                      <p className='mt-1 text-sm'>
                        {orderData.materialType === 'other'
                          ? `Other: ${orderData.customMaterialType || orderData.materialGrade || 'Not specified'}`
                          : orderData.materialType}
                      </p>
                    </div>
                  )}
                  {orderData.materialGrade && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        Material Grade
                      </Label>
                      <p className='mt-1 text-sm'>{orderData.materialGrade}</p>
                    </div>
                  )}
                  {orderData.requiresQC && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        QC Verification Required
                      </Label>
                      <p className='mt-1 text-sm'>
                        {orderData.requiresQC === 'yes' ? 'Yes' : 'No'}
                      </p>
                    </div>
                  )}
                  {orderData.subProcess && (
                    <div>
                      <Label className='text-muted-foreground text-sm font-medium'>
                        Sub Process
                      </Label>
                      <p className='mt-1 text-sm'>{orderData.subProcess}</p>
                    </div>
                  )}
                </div>
                {orderData.qcNotes && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      QC Notes & Remarks
                    </Label>
                    <div className='bg-muted/50 text-foreground mt-1 rounded-md border p-3 text-sm whitespace-pre-wrap'>
                      {orderData.qcNotes}
                    </div>
                  </div>
                )}
                {orderData.postProcessing && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Post Processing Requirements
                    </Label>
                    <p className='mt-1 text-sm whitespace-pre-wrap'>
                      {orderData.postProcessing}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        )}

        {/* Documents and Files - Show for single part orders or when no parts array */}
        {(!orderData.parts || orderData.parts.length === 0) &&
          orderData.driveLinks && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <CheckCircle className='h-5 w-5 text-green-500' />
                  <span>Documents and Files</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderDriveLinkSection(
                  orderData.driveLinks,
                  'Shared Drive Links'
                )}
              </CardContent>
            </Card>
          )}

        {/* New Updates Section */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>New Updates (if required)</span>
              </CardTitle>
              <Button
                size='sm'
                onClick={() => setShowAddUpdateDialog(true)}
                className='flex items-center space-x-1'
              >
                <Plus className='h-4 w-4' />
                <span>Add Update</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingUpdates ? (
              <p className='text-muted-foreground text-sm'>
                Loading updates...
              </p>
            ) : orderUpdates.length > 0 ? (
              <div className='space-y-3'>
                {orderUpdates.map((update: any) => (
                  <div key={update.id} className='rounded-md border p-3'>
                    <div className='flex items-start justify-between'>
                      <div className='flex-1'>
                        <div className='mb-2 flex items-center space-x-2'>
                          <Badge variant='secondary' className='text-xs'>
                            {update.user.firstName} {update.user.lastName}
                          </Badge>
                          <span className='text-muted-foreground text-xs'>
                            {formatDateForTable(update.createdAt)}
                          </span>
                        </div>
                        <p className='mb-2 text-sm'>{update.comment}</p>
                        <div className='flex items-center space-x-2'>
                          <Button
                            size='sm'
                            variant='link'
                            className='h-auto p-0 text-blue-600'
                            onClick={() =>
                              window.open(
                                update.driveLink,
                                '_blank',
                                'noopener,noreferrer'
                              )
                            }
                          >
                            <ExternalLink className='mr-1 h-3 w-3' />
                            View shared files
                          </Button>
                          <Button
                            size='sm'
                            variant='ghost'
                            className='h-6 w-6 p-0'
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(
                                  update.driveLink
                                );
                                showToast.success(
                                  'Copied',
                                  'Drive link copied to clipboard'
                                );
                              } catch (err) {
                                console.error('Failed to copy link:', err);
                              }
                            }}
                          >
                            <Copy className='h-3 w-3' />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-muted-foreground text-sm'>
                No additional updates have been added yet. Click "Add Update" to
                add new drive links and comments.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Update Dialog */}
      <AddOrderUpdateDialog
        isOpen={showAddUpdateDialog}
        onClose={() => setShowAddUpdateDialog(false)}
        onSuccess={fetchOrderUpdates}
        orderId={(orderData as any).id || orderData.orderId}
        orderType='FAB_PRO'
      />
    </div>
  );
}
