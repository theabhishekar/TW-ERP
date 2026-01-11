// @ts-nocheck
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Package,
  FileText,
  Settings,
  AlertCircle,
  Plus,
  ExternalLink,
  Copy,
  CheckCircle
} from 'lucide-react';
import { FabProOrder } from '@/types/dashboard';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import AssemblyFormView from '@/features/user-dashboard/components/form-views/assembly-form-view';
import AddOrderUpdateDialog from '@/components/modal/add-order-update-dialog';
import { formatDateForTable } from '@/lib/format';
import { showToast } from '@/lib/toast';

export default function OrderPartsDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<FabProOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUpdateDialog, setShowAddUpdateDialog] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState<any[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);

  useEffect(() => {
    async function fetchOrderDetails() {
      try {
        setLoading(true);
        const response = await fetch('/api/user/orders');
        if (!response.ok) {
          throw new Error('Failed to fetch orders');
        }

        const data = await response.json();
        const foundOrder = data.orders.find(
          (o: FabProOrder) => o.id === params.orderId
        );

        if (!foundOrder) {
          setError('Order not found');
          return;
        }

        setOrder(foundOrder);
        // Fetch updates after order is loaded
        fetchOrderUpdates(foundOrder.id);
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    }

    if (params.orderId) {
      fetchOrderDetails();
    }
  }, [params.orderId]);

  const fetchOrderUpdates = async (orderId?: string) => {
    try {
      const id = orderId || order?.id;
      if (!id) return;

      const response = await fetch(
        `/api/order-updates?orderId=${id}&orderType=FAB_PRO`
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

  if (loading) {
    return (
      <PageContainer>
        <div className='flex min-h-[400px] items-center justify-center'>
          <div className='text-center'>
            <div className='border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2'></div>
            <p>Loading order details...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error || !order) {
    return (
      <PageContainer>
        <div className='py-8 text-center'>
          <AlertCircle className='mx-auto mb-4 h-12 w-12 text-red-500' />
          <h2 className='mb-2 text-xl font-semibold'>Error</h2>
          <p className='text-muted-foreground mb-4'>
            {error || 'Order not found'}
          </p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Go Back
          </Button>
        </div>
      </PageContainer>
    );
  }

  const parts = order.parts || [];

  // Check if this is an assembly order
  const isAssemblyOrder =
    order.isAssemblyOrder ||
    (order.orderName &&
      (order.orderName.toLowerCase().includes('assembly') ||
        order.orderName.toLowerCase().includes('bom'))) ||
    ((order as any).items && Array.isArray((order as any).items));

  // If it's an assembly order, use AssemblyFormView
  if (isAssemblyOrder) {
    const assemblyOrderData = {
      orderId: order.id || '',
      orderName: order.orderName || 'Assembly BOM Order',
      customerName: order.customerName || '',
      startDate: order.startDate || '',
      dueDate: order.dueDate || '',
      status: order.status || 'RFQ Submitted',
      items: (order as any).items || [],
      disclaimerAgreed: (order as any).disclaimerAgreed || false,
      projectTitle: order.orderName || '',
      briefDescription: (order as any).briefDescription || '',
      contactName: (order as any).contactName || '',
      contactEmail: (order as any).contactEmail || '',
      contactPhone: (order as any).contactPhone || '',
      organizationName: (order as any).organizationName || '',
      selectedFiles: (order as any).selectedFiles || {},
      additionalNotes: (order as any).additionalNotes || '',
      urgencyLevel: (order as any).urgencyLevel || ''
    };

    return (
      <PageContainer>
        <div className='mb-6'>
          <Button
            variant='outline'
            onClick={() => router.back()}
            className='flex items-center justify-center p-2'
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
        </div>
        <AssemblyFormView orderData={assemblyOrderData} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <Button
              variant='outline'
              onClick={() => router.back()}
              className='flex items-center justify-center p-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <Heading
                title={order.orderName}
                description={`Order ID: ${order.orderId}`}
              />
            </div>
          </div>
          <Badge variant='outline' className='text-sm'>
            {order.status}
          </Badge>
        </div>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Package className='h-5 w-5' />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-4'>
              <div className='text-center'>
                <div className='text-2xl font-bold text-blue-600'>
                  {parts.length}
                </div>
                <div className='text-muted-foreground text-sm'>
                  {order.isAssemblyOrder ? 'Total Components' : 'Total Parts'}
                </div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-green-600'>
                  {parts.reduce(
                    (sum, part) => sum + parseInt(part.quantity || '0'),
                    0
                  )}
                </div>
                <div className='text-muted-foreground text-sm'>
                  Total Quantity
                </div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-purple-600'>
                  {order.status}
                </div>
                <div className='text-muted-foreground text-sm'>Status</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-orange-600'>
                  {order.startDate
                    ? new Date(order.startDate).toLocaleDateString()
                    : 'N/A'}
                </div>
                <div className='text-muted-foreground text-sm'>Start Date</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parts/Components List */}
        <div className='space-y-4'>
          <div className='flex items-center gap-2'>
            <Package className='h-5 w-5' />
            <h2 className='text-xl font-semibold'>
              {order.isAssemblyOrder ? 'Component Details' : 'Parts Details'}
            </h2>
          </div>

          {parts.map((part, index) => (
            <Card
              key={`${part.id}-${index}`}
              className={`border-l-4 ${order.isAssemblyOrder ? 'border-l-purple-500' : 'border-l-blue-500'}`}
            >
              <CardHeader className='pb-3'>
                <CardTitle className='flex items-center gap-2 text-lg'>
                  <Package className='h-4 w-4' />
                  {order.isAssemblyOrder
                    ? `Component ${index + 1}: ${part.partName || 'Unnamed Component'}`
                    : `Part ${index + 1}: ${part.partName || 'Unnamed Part'}`}
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-6'>
                {/* Basic Information */}
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>
                    Basic Information
                  </h4>
                  {part.isAssemblyComponent ? (
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                      <div>
                        <div className='text-sm font-medium'>Item No.</div>
                        <div className='text-lg font-semibold text-purple-600'>
                          {part.itemNo || 'Not specified'}
                        </div>
                      </div>
                      <div>
                        <div className='text-sm font-medium'>Quantity</div>
                        <div className='text-lg font-semibold text-blue-600'>
                          {part.quantity} {part.unitsForQty || ''}
                        </div>
                      </div>
                      <div>
                        <div className='text-sm font-medium'>Type</div>
                        <Badge
                          variant={
                            part.materialType === 'Manufactured'
                              ? 'default'
                              : 'secondary'
                          }
                          className='text-xs'
                        >
                          {part.materialType || 'Not specified'}
                        </Badge>
                      </div>
                      <div className='md:col-span-2'>
                        <div className='text-sm font-medium'>
                          Category / Sub-Assembly
                        </div>
                        <div>{part.categorySubAssembly || 'Not specified'}</div>
                      </div>
                      <div>
                        <div className='text-sm font-medium'>Model Number</div>
                        <div>{part.modelNumber || 'Not specified'}</div>
                      </div>
                      {part.partDescription && (
                        <div className='md:col-span-3'>
                          <div className='text-sm font-medium'>
                            Part Description / Specifications
                          </div>
                          <div className='mt-1 rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900'>
                            {part.partDescription}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                      <div>
                        <div className='text-sm font-medium'>Quantity</div>
                        <div className='text-lg font-semibold text-blue-600'>
                          {part.quantity}
                        </div>
                      </div>
                      <div>
                        <div className='text-sm font-medium'>Material Type</div>
                        <div>
                          {part.materialType === 'other'
                            ? `Other: ${part.customMaterialType || part.materialGrade || 'Not specified'}`
                            : part.materialType || 'Not specified'}
                        </div>
                      </div>
                      <div>
                        <div className='text-sm font-medium'>
                          Material Grade
                        </div>
                        <div>
                          {part.materialType === 'other' &&
                          !part.customMaterialType
                            ? 'Not specified'
                            : part.materialGrade || 'Not specified'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Process Information */}
                <div>
                  <h4 className='text-muted-foreground mb-3 text-sm font-medium'>
                    {part.isAssemblyComponent
                      ? 'Manufacturing Information'
                      : 'Process Information'}
                  </h4>
                  {part.isAssemblyComponent ? (
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                      <div>
                        <div className='text-sm font-medium'>
                          Process / Vendor
                        </div>
                        <div>{part.processFlow || 'Not specified'}</div>
                      </div>
                      {part.packagingRequirements && (
                        <div>
                          <div className='text-sm font-medium'>
                            Packaging Requirements
                          </div>
                          <div>{part.packagingRequirements}</div>
                        </div>
                      )}
                      {part.specialCertifications && (
                        <div className='md:col-span-2'>
                          <div className='text-sm font-medium'>
                            Special Certifications
                          </div>
                          <div className='mt-1 rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900'>
                            {part.specialCertifications}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                      <div>
                        <div className='text-sm font-medium'>
                          Post Processing
                        </div>
                        <div>{part.postProcessing || 'Not specified'}</div>
                      </div>
                    </div>
                  )}
                </div>

                {!part.isAssemblyComponent && (
                  <>
                    <Separator />

                    {/* Quality Control */}
                    <div>
                      <h4 className='text-muted-foreground mb-3 text-sm font-medium'>
                        Quality Control
                      </h4>
                      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                        <div>
                          <div className='text-sm font-medium'>Requires QC</div>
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
                        {part.qcNotes && (
                          <div className='md:col-span-2'>
                            <div className='text-sm font-medium'>QC Notes</div>
                            <div className='bg-muted/50 text-foreground mt-1 rounded-md border p-3 text-sm'>
                              {part.qcNotes}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Process Steps */}
                {part.processSteps &&
                  part.processSteps.some((step: any) => step.step?.trim()) && (
                    <>
                      <Separator />
                      <div>
                        <h4 className='text-muted-foreground mb-3 flex items-center gap-2 text-sm font-medium'>
                          <Settings className='h-4 w-4' />
                          Process Steps
                        </h4>
                        <div className='space-y-2'>
                          {part.processSteps
                            .filter((step: any) => step.step?.trim())
                            .map((step: any, stepIndex: number) => (
                              <div
                                key={`${part.id}-step-${stepIndex}`}
                                className='flex items-start gap-3'
                              >
                                <Badge
                                  variant='outline'
                                  className='min-w-fit text-xs'
                                >
                                  {stepIndex + 1}
                                </Badge>
                                <div className='text-sm'>{step.step}</div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </>
                  )}

                {/* Files */}
                {part.files &&
                  (part.files.advanced ||
                    part.files.drawing2d ||
                    part.files.engineeringDesign) && (
                    <>
                      <Separator />
                      <div>
                        <h4 className='text-muted-foreground mb-3 flex items-center gap-2 text-sm font-medium'>
                          <FileText className='h-4 w-4' />
                          Attached Files
                        </h4>
                        <div className='grid grid-cols-1 gap-3 md:grid-cols-3'>
                          {part.files.advanced && (
                            <div className='flex items-center gap-2 rounded bg-gray-50 p-2 text-sm dark:bg-gray-900'>
                              <FileText className='h-4 w-4' />
                              <div>
                                <div className='font-medium'>Advanced</div>
                                <div className='text-muted-foreground text-xs'>
                                  {part.files.advanced.name}
                                </div>
                              </div>
                            </div>
                          )}
                          {part.files.drawing2d && (
                            <div className='flex items-center gap-2 rounded bg-gray-50 p-2 text-sm dark:bg-gray-900'>
                              <FileText className='h-4 w-4' />
                              <div>
                                <div className='font-medium'>2D Drawing</div>
                                <div className='text-muted-foreground text-xs'>
                                  {part.files.drawing2d.name}
                                </div>
                              </div>
                            </div>
                          )}
                          {part.files.engineeringDesign && (
                            <div className='flex items-center gap-2 rounded bg-gray-50 p-2 text-sm dark:bg-gray-900'>
                              <FileText className='h-4 w-4' />
                              <div>
                                <div className='font-medium'>
                                  Engineering Design
                                </div>
                                <div className='text-muted-foreground text-xs'>
                                  {part.files.engineeringDesign.name}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                {/* Drive Links */}
                {(part as any).driveLinks &&
                  (((part as any).driveLinks.advanced &&
                    Array.isArray((part as any).driveLinks.advanced) &&
                    (part as any).driveLinks.advanced.length > 0) ||
                    ((part as any).driveLinks.drawing2d &&
                      Array.isArray((part as any).driveLinks.drawing2d) &&
                      (part as any).driveLinks.drawing2d.length > 0) ||
                    ((part as any).driveLinks.engineeringDesign &&
                      (Array.isArray(
                        (part as any).driveLinks.engineeringDesign
                      ) ||
                        typeof (part as any).driveLinks.engineeringDesign ===
                          'string') &&
                      ((Array.isArray(
                        (part as any).driveLinks.engineeringDesign
                      ) &&
                        (part as any).driveLinks.engineeringDesign.length >
                          0) ||
                        (typeof (part as any).driveLinks.engineeringDesign ===
                          'string' &&
                          (part as any).driveLinks.engineeringDesign.trim()
                            .length > 0)))) && (
                    <>
                      <Separator />
                      <div>
                        <h4 className='text-muted-foreground mb-3 flex items-center gap-2 text-sm font-medium'>
                          <FileText className='h-4 w-4' />
                          Shared Drive Links
                        </h4>
                        <div className='space-y-2'>
                          {(part as any).driveLinks.engineeringDesign && (
                            <div className='space-y-2'>
                              {Array.isArray(
                                (part as any).driveLinks.engineeringDesign
                              ) ? (
                                (part as any).driveLinks.engineeringDesign.map(
                                  (link: string, index: number) => (
                                    <div
                                      key={index}
                                      className='rounded-md border p-3'
                                    >
                                      <div className='flex items-center justify-between'>
                                        <div>
                                          <p className='text-sm font-medium'>
                                            Engineering Design File {index + 1}{' '}
                                            *
                                          </p>
                                          <p className='text-muted-foreground text-sm'>
                                            Link provided:{' '}
                                            {link.substring(0, 50)}
                                            {link.length > 50 ? '...' : ''}
                                          </p>
                                        </div>
                                        <Button
                                          size='sm'
                                          variant='link'
                                          className='h-auto p-0 text-blue-600'
                                          onClick={() =>
                                            window.open(
                                              link,
                                              '_blank',
                                              'noopener,noreferrer'
                                            )
                                          }
                                        >
                                          🔗 View shared files
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                )
                              ) : (
                                <div className='rounded-md border p-3'>
                                  <div className='flex items-center justify-between'>
                                    <div>
                                      <p className='text-sm font-medium'>
                                        Engineering Design File *
                                      </p>
                                      <p className='text-muted-foreground text-sm'>
                                        Link provided:{' '}
                                        {(
                                          part as any
                                        ).driveLinks.engineeringDesign.substring(
                                          0,
                                          50
                                        )}
                                        {(part as any).driveLinks
                                          .engineeringDesign.length > 50
                                          ? '...'
                                          : ''}
                                      </p>
                                    </div>
                                    <Button
                                      size='sm'
                                      variant='link'
                                      className='h-auto p-0 text-blue-600'
                                      onClick={() =>
                                        window.open(
                                          (part as any).driveLinks
                                            .engineeringDesign,
                                          '_blank',
                                          'noopener,noreferrer'
                                        )
                                      }
                                    >
                                      🔗 View shared files
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          {(part as any).driveLinks.drawing2d &&
                            Array.isArray((part as any).driveLinks.drawing2d) &&
                            (part as any).driveLinks.drawing2d.length > 0 && (
                              <div className='space-y-2'>
                                <p className='text-sm font-medium'>
                                  2D Drawing File *
                                </p>
                                {(part as any).driveLinks.drawing2d.map(
                                  (link: string, index: number) => (
                                    <div
                                      key={index}
                                      className='rounded-md border p-3'
                                    >
                                      <div className='flex items-center justify-between'>
                                        <div>
                                          <p className='text-muted-foreground text-sm'>
                                            2D File {index + 1}:{' '}
                                            {link.substring(0, 40)}
                                            {link.length > 40 ? '...' : ''}
                                          </p>
                                        </div>
                                        <Button
                                          size='sm'
                                          variant='link'
                                          className='h-auto p-0 text-blue-600'
                                          onClick={() =>
                                            window.open(
                                              link,
                                              '_blank',
                                              'noopener,noreferrer'
                                            )
                                          }
                                        >
                                          🔗 View shared files
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                          {(part as any).driveLinks.advanced &&
                            Array.isArray((part as any).driveLinks.advanced) &&
                            (part as any).driveLinks.advanced.length > 0 && (
                              <div className='space-y-2'>
                                <p className='text-sm font-medium'>
                                  Advanced Documentation
                                </p>
                                {(part as any).driveLinks.advanced.map(
                                  (link: string, index: number) => (
                                    <div
                                      key={index}
                                      className='rounded-md border p-3'
                                    >
                                      <div className='flex items-center justify-between'>
                                        <div>
                                          <p className='text-muted-foreground text-sm'>
                                            Advanced Doc {index + 1}:{' '}
                                            {link.substring(0, 40)}
                                            {link.length > 40 ? '...' : ''}
                                          </p>
                                        </div>
                                        <Button
                                          size='sm'
                                          variant='link'
                                          className='h-auto p-0 text-blue-600'
                                          onClick={() =>
                                            window.open(
                                              link,
                                              '_blank',
                                              'noopener,noreferrer'
                                            )
                                          }
                                        >
                                          🔗 View shared files
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    </>
                  )}
              </CardContent>
            </Card>
          ))}
        </div>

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
      {order && (
        <AddOrderUpdateDialog
          isOpen={showAddUpdateDialog}
          onClose={() => setShowAddUpdateDialog(false)}
          onSuccess={() => fetchOrderUpdates()}
          orderId={order.id}
          orderType='FAB_PRO'
        />
      )}
    </PageContainer>
  );
}
