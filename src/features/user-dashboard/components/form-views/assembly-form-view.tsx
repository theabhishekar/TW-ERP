// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Plus, ExternalLink, Copy } from 'lucide-react';
import { formatDateForTable } from '@/lib/format';
import { showToast } from '@/lib/toast';
import AddOrderUpdateDialog from '@/components/modal/add-order-update-dialog';

interface AssemblyItem {
  id: string;
  itemNo: string;
  categorySubAssembly: string;
  material: string;
  partName: string;
  partDescription: string;
  type: 'Manufactured' | 'Bought Out';
  processVendor: string;
  modelNumber: string;
  qty: string;
  unitsForQty: string;
  packagingRequirements?: string;
  specialCertifications?: string;
}

interface AssemblyOrderData {
  // Basic Order Information
  orderId: string;
  orderName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  status: string;

  // Assembly Form Data (stored in orderData JSON field)
  items?: AssemblyItem[];
  disclaimerAgreed?: boolean;

  // Legacy fields for backward compatibility
  projectTitle?: string;
  briefDescription?: string;

  // Contact Information
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  organizationName?: string;

  // File information from form submission
  selectedFiles?: {
    assemblyBOM?: { name: string; size: number; type: string } | null;
    additional?: { name: string; size: number; type: string } | null;
  };

  // Additional Information
  additionalNotes?: string;
  urgencyLevel?: string;

  // Internal submission information
  submittedByInternal?: boolean;
  submittedByInternalUserId?: string;
  submittedByInternalUserName?: string;
  submittedAt?: string;
}

interface AssemblyFormViewProps {
  orderData: AssemblyOrderData;
}

export default function AssemblyFormView({ orderData }: AssemblyFormViewProps) {
  const [showAddUpdateDialog, setShowAddUpdateDialog] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState<any[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);

  useEffect(() => {
    fetchOrderUpdates();
  }, []);

  const fetchOrderUpdates = async () => {
    try {
      const response = await fetch(
        `/api/order-updates?orderId=${orderData.orderId}&orderType=ASSEMBLY`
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RFQ Submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Quote Submitted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Payment Pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Assembly':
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
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Assembly BOM Order</h1>
            <p className='text-muted-foreground'>
              Order ID: {orderData.orderId}
            </p>
          </div>
          <Badge variant='outline' className={getStatusColor(orderData.status)}>
            {orderData.status}
          </Badge>
        </div>
      </div>

      <div className='space-y-6'>
        {/* Order Overview */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Order Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Order Name
                </Label>
                <p className='text-foreground mt-1 text-sm font-medium'>
                  {orderData.orderName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Customer Name
                </Label>
                <p className='text-foreground mt-1 text-sm'>
                  {orderData.customerName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Start Date
                </Label>
                <p className='text-foreground mt-1 text-sm'>
                  {formatDate(orderData.startDate)}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Due Date
                </Label>
                <p className='text-foreground mt-1 text-sm'>
                  {formatDate(orderData.dueDate)}
                </p>
              </div>
            </div>
            {(orderData.projectTitle || orderData.briefDescription) && (
              <div className='mt-4'>
                {orderData.projectTitle && (
                  <div className='mb-3'>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Project Title
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.projectTitle}</p>
                  </div>
                )}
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
            )}
          </CardContent>
        </Card>

        {/* Assembly Components Summary */}
        {orderData.items && orderData.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Assembly Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Total Components
                  </Label>
                  <p className='text-foreground mt-1 text-lg font-semibold'>
                    {orderData.items.length}
                  </p>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Manufactured Parts
                  </Label>
                  <p className='text-foreground mt-1 text-lg font-semibold'>
                    {
                      orderData.items.filter(
                        (item) => item.type === 'Manufactured'
                      ).length
                    }
                  </p>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Bought Out Parts
                  </Label>
                  <p className='text-foreground mt-1 text-lg font-semibold'>
                    {
                      orderData.items.filter(
                        (item) => item.type === 'Bought Out'
                      ).length
                    }
                  </p>
                </div>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Disclaimer Status
                </Label>
                <p className='mt-1 flex items-center gap-2'>
                  {orderData.disclaimerAgreed ? (
                    <>
                      <CheckCircle className='h-4 w-4 text-green-500' />
                      <span className='font-medium text-green-600'>Agreed</span>
                    </>
                  ) : (
                    <>
                      <span className='h-4 w-4 text-red-500'>✗</span>
                      <span className='font-medium text-red-600'>
                        Not agreed
                      </span>
                    </>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detailed Component Specifications */}
        {orderData.items && orderData.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Component Specifications</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-6'>
                {orderData.items.map((item, index) => (
                  <div
                    key={item.id}
                    className='space-y-4 rounded-lg border p-6'
                  >
                    <div className='flex items-center justify-between border-b pb-3'>
                      <h3 className='text-lg font-semibold'>
                        Component #{index + 1}
                      </h3>
                      <Badge
                        variant='outline'
                        className={
                          item.type === 'Manufactured'
                            ? 'border-green-200 bg-green-100 text-green-800'
                            : 'border-blue-200 bg-blue-100 text-blue-800'
                        }
                      >
                        {item.type}
                      </Badge>
                    </div>

                    {/* Basic Information Section */}
                    <div>
                      <h4 className='text-foreground mb-3 font-medium'>
                        Basic Information
                      </h4>
                      <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Item No.
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.itemNo || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Material
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.material || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Category / Sub-Assembly
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.categorySubAssembly || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Part Name
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.partName || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Part Description / Specifications
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.partDescription || 'Not specified'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Manufacturing & Process Details */}
                    <div>
                      <h4 className='text-foreground mb-3 font-medium'>
                        Manufacturing & Process Details
                      </h4>
                      <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Type
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.type}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Process / Vendor
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.processVendor || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Model Number for Reference
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.modelNumber || 'Not specified'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Information */}
                    <div>
                      <h4 className='text-foreground mb-3 font-medium'>
                        Quantity Information
                      </h4>
                      <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Quantity
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.qty || 'Not specified'}
                          </p>
                        </div>
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Units for QTY
                          </Label>
                          <p className='text-foreground mt-1 font-medium'>
                            {item.unitsForQty || 'Not specified'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Advanced Requirements (Optional) */}
                    {(item.packagingRequirements ||
                      item.specialCertifications) && (
                      <div>
                        <h4 className='text-foreground mb-3 font-medium'>
                          Advanced Requirements
                        </h4>
                        <div className='space-y-3 text-sm'>
                          {item.packagingRequirements && (
                            <div>
                              <Label className='text-muted-foreground font-medium'>
                                Packaging Requirements
                              </Label>
                              <p className='text-foreground bg-secondary/50 mt-1 rounded p-3 font-medium'>
                                {item.packagingRequirements}
                              </p>
                            </div>
                          )}
                          {item.specialCertifications && (
                            <div>
                              <Label className='text-muted-foreground font-medium'>
                                Special Certifications / Standards
                              </Label>
                              <p className='text-foreground bg-secondary/50 mt-1 rounded p-3 font-medium'>
                                {item.specialCertifications}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Additional Information */}
        {(orderData.additionalNotes || orderData.urgencyLevel) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Additional Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {orderData.urgencyLevel && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Urgency Level
                  </Label>
                  <Badge
                    variant='outline'
                    className={
                      orderData.urgencyLevel === 'High'
                        ? 'border-red-200 bg-red-100 text-red-800'
                        : orderData.urgencyLevel === 'Medium'
                          ? 'border-yellow-200 bg-yellow-100 text-yellow-800'
                          : 'border-green-200 bg-green-100 text-green-800'
                    }
                  >
                    {orderData.urgencyLevel}
                  </Badge>
                </div>
              )}
              {orderData.additionalNotes && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Additional Notes
                  </Label>
                  <p className='text-foreground mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.additionalNotes}
                  </p>
                </div>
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
        orderId={orderData.orderId}
        orderType='ASSEMBLY'
      />
    </div>
  );
}
