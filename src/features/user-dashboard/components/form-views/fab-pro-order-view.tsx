'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, FileText, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateForTable } from '@/lib/format';

interface FabProOrderData {
  // Basic Order Information
  orderId: string;
  orderName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  status: string;

  // Form Data (stored in orderData JSON field) - matches FabProForm fields
  partName?: string;
  quantity?: string;
  materialType?: string;
  materialGrade?: string;
  requiresQC?: string;
  processFlow?: string;
  subProcess?: string;
  postProcessing?: string;
  qcNotes?: string;

  // Process steps from advanced requirements
  processSteps?: Array<{ id: string; step: string }>;

  // File information from form submission
  selectedFiles?: {
    engineeringDesign?: { name: string; size: number; type: string } | null;
    drawing2d?: { name: string; size: number; type: string } | null;
    advanced?: { name: string; size: number; type: string } | null;
  };

  // Drive Links from form submission
  driveLinks?: {
    engineeringDesign?: string;
    drawing2d?: string;
    advanced?: string;
  };

  // Legacy file information
  engineeringDesignFile?: { name: string; size: number } | null;
  drawing2dFile?: { name: string; size: number } | null;
  advancedDocFile?: { name: string; size: number } | null;

  // Legacy fields for backward compatibility
  projectTitle?: string;
  briefDescription?: string;
  dimensions?: string;
  tolerances?: string;
  surfaceFinish?: string;
  timeline?: string;
  budgetRange?: string;
  specialRequirements?: string;
  applicationArea?: string;

  // Contact Information
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  organizationName?: string;

  // Technical Specifications
  technicalDrawings?: any[];
  cadFiles?: any[];
  referenceImages?: any[];
  materialCertificates?: any[];
  otherDocuments?: any[];

  // Manufacturing Details (legacy)
  manufacturingProcess?: string[];
  qualityRequirements?: string;
  packagingRequirements?: string;
  deliveryLocation?: string;

  // Additional Information
  previousExperience?: string;
  additionalNotes?: string;
  urgencyLevel?: string;

  // Legacy uploaded documents
  uploadedDocuments?: any[];

  // Internal submission information
  submittedByInternal?: boolean;
  submittedByInternalUserId?: string;
  submittedByInternalUserName?: string;
  submittedAt?: string;
}

interface FabProOrderViewProps {
  orderData: FabProOrderData;
}

export default function FabProOrderView({ orderData }: FabProOrderViewProps) {
  const handleFileDownload = async (fileInfo: any, fileType: string) => {
    if (!fileInfo) {
      alert('File information not available');
      return;
    }

    try {
      // For now, we'll create a placeholder download since actual files aren't stored
      // In a real implementation, you'd call an API endpoint to get the actual file
      const response = await fetch(`/api/files/download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: orderData.orderId,
          fileType: fileType,
          fileName: fileInfo.name
        })
      });

      if (response.ok) {
        // Create a blob from the response and trigger download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = fileInfo.name;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        // Fallback: Show file info since actual file isn't available
        alert(
          `File: ${fileInfo.name}\nSize: ${(fileInfo.size / 1024 / 1024).toFixed(2)} MB\nType: ${fileInfo.type}\n\nNote: Actual file download not implemented yet. This shows the stored file metadata.`
        );
      }
    } catch (error) {
      console.error('Download error:', error);
      // Fallback: Show file info
      alert(
        `File: ${fileInfo.name}\nSize: ${(fileInfo.size / 1024 / 1024).toFixed(2)} MB\nType: ${fileInfo.type}\n\nNote: File download failed. Showing stored metadata instead.`
      );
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

  const renderFileSection = (
    files: any[] | Record<string, any> | undefined,
    title: string
  ) => {
    if (
      !files ||
      (Array.isArray(files) && files.length === 0) ||
      (typeof files === 'object' && Object.keys(files).length === 0)
    ) {
      return null; // Don't render anything if no files
    }

    const fileList = Array.isArray(files) ? files : Object.values(files).flat();

    if (fileList.length === 0) {
      return null; // Don't render if still no files
    }

    return (
      <div>
        <Label className='text-muted-foreground text-sm font-medium'>
          {title}
        </Label>
        <div className='mt-2 space-y-2'>
          {fileList.map((file: any, index: number) => (
            <div
              key={`${title}-file-${index}-${file?.name || index}`}
              className='flex items-center justify-between rounded-md border p-3'
            >
              <div className='flex items-center space-x-3'>
                <FileText className='h-5 w-5 text-blue-500' />
                <div>
                  <p className='text-sm font-medium'>
                    {file?.name || `File ${index + 1}`}
                  </p>
                  {file?.size && (
                    <p className='text-muted-foreground text-xs'>
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}
                </div>
              </div>
              <div className='flex space-x-2'>
                <Button size='sm' variant='outline'>
                  <Eye className='mr-1 h-4 w-4' />
                  View
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() =>
                    handleFileDownload(
                      file,
                      `${title.toLowerCase().replace(/\s+/g, '-')}-${index}`
                    )
                  }
                >
                  <Download className='mr-1 h-4 w-4' />
                  Download
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render drive link section with compact display
  const renderDriveLinkSection = (
    driveLinks: { [key: string]: string } | undefined,
    title: string
  ) => {
    if (!driveLinks) return null;

    const linkEntries = Object.entries(driveLinks).filter(
      ([_, url]) => url && url.trim()
    );

    if (linkEntries.length === 0) {
      return null; // Don't render if no links
    }

    return (
      <div>
        <Label className='text-muted-foreground text-sm font-medium'>
          {title}
        </Label>
        <div className='mt-2 space-y-2'>
          {linkEntries.map(([key, url], index) => (
            <div
              key={`${title}-link-${index}-${key}`}
              className='rounded-md border p-3'
            >
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium'>
                    {getLinkDisplayName(key)} *
                  </p>
                  <p className='text-muted-foreground text-sm'>
                    Link provided: {url.substring(0, 50)}$
                    {url.length > 50 ? '...' : ''}
                  </p>
                </div>
                <Button
                  size='sm'
                  variant='link'
                  className='h-auto p-0 text-blue-600'
                  onClick={() =>
                    window.open(url, '_blank', 'noopener,noreferrer')
                  }
                >
                  🔗 View shared files
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Helper function to get display name for link keys
  const getLinkDisplayName = (key: string): string => {
    const displayNames: Record<string, string> = {
      engineeringDesign: 'Engineering Design File',
      drawing2d: '2D Drawing File',
      advanced: 'Advanced Documentation'
    };
    return displayNames[key] || key;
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
            <h1 className='text-3xl font-bold'>
              Fabrication & Manufacturing Order
            </h1>
            <p className='text-muted-foreground'>
              This order covers all requirements for fabrication and
              manufacturing processes.
              <br />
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
                <p className='mt-1 text-sm font-medium'>
                  {orderData.orderName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Customer Name
                </Label>
                <p className='mt-1 text-sm'>
                  {orderData.customerName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Start Date
                </Label>
                <p className='mt-1 text-sm'>
                  {formatDate(orderData.startDate)}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Due Date
                </Label>
                <p className='mt-1 text-sm'>{formatDate(orderData.dueDate)}</p>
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

        {/* Technical Specifications - Only show if data exists */}
        {(orderData.partName ||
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
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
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
                    <p className='mt-1 text-sm'>{orderData.materialType}</p>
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
        )}

        {/* Process Steps - Only show if data exists */}
        {orderData.processSteps &&
          orderData.processSteps.some((step) => step.step.trim()) && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <CheckCircle className='h-5 w-5 text-green-500' />
                  <span>Recommended Process Flow</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-2'>
                  {orderData.processSteps
                    .filter((step) => step.step.trim())
                    .map((step, index) => (
                      <div key={step.id}>
                        <Label className='text-muted-foreground text-sm font-medium'>
                          Step {index + 1}
                        </Label>
                        <p className='mt-1 text-sm'>{step.step}</p>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

        {/* Manufacturing Details - Only show if data exists */}
        {(orderData.manufacturingProcess ||
          orderData.postProcessing ||
          orderData.qualityRequirements ||
          orderData.packagingRequirements) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Manufacturing Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {orderData.manufacturingProcess && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Manufacturing Process
                  </Label>
                  <p className='mt-1 text-sm'>
                    {Array.isArray(orderData.manufacturingProcess)
                      ? orderData.manufacturingProcess.join(', ')
                      : orderData.manufacturingProcess}
                  </p>
                </div>
              )}
              {orderData.postProcessing && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Post Processing
                  </Label>
                  <p className='mt-1 text-sm'>
                    {Array.isArray(orderData.postProcessing)
                      ? orderData.postProcessing.join(', ')
                      : orderData.postProcessing}
                  </p>
                </div>
              )}
              {orderData.qualityRequirements && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Quality Requirements
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.qualityRequirements}
                  </p>
                </div>
              )}
              {orderData.packagingRequirements && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Packaging Requirements
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.packagingRequirements}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Project Requirements - Only show if data exists */}
        {(orderData.timeline ||
          orderData.budgetRange ||
          orderData.urgencyLevel ||
          orderData.specialRequirements ||
          orderData.deliveryLocation) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Project Requirements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                {orderData.timeline && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Timeline
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.timeline}</p>
                  </div>
                )}
                {orderData.budgetRange && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Budget Range
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.budgetRange}</p>
                  </div>
                )}
                {orderData.urgencyLevel && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Urgency Level
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.urgencyLevel}</p>
                  </div>
                )}
              </div>
              {orderData.specialRequirements && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Special Requirements
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.specialRequirements}
                  </p>
                </div>
              )}
              {orderData.deliveryLocation && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Delivery Location
                  </Label>
                  <p className='mt-1 text-sm'>{orderData.deliveryLocation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Documents and Files - Show drive links if available, fall back to files */}
        {(() => {
          const hasDriveLinks =
            orderData.driveLinks &&
            Object.values(orderData.driveLinks).some(
              (link) => link && link.trim()
            );
          const hasFiles =
            orderData.selectedFiles ||
            orderData.engineeringDesignFile ||
            orderData.drawing2dFile ||
            orderData.advancedDocFile ||
            orderData.technicalDrawings ||
            orderData.cadFiles ||
            orderData.referenceImages ||
            orderData.materialCertificates ||
            orderData.uploadedDocuments;

          if (!hasDriveLinks && !hasFiles) return null;

          return (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <CheckCircle className='h-5 w-5 text-green-500' />
                  <span>Documents and Files</span>
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Priority 1: Drive Links */}
                {hasDriveLinks && (
                  <>
                    {renderDriveLinkSection(
                      orderData.driveLinks,
                      'Shared Drive Links'
                    )}
                  </>
                )}

                {/* Priority 2: Legacy files (only if no drive links) */}
                {!hasDriveLinks &&
                  (() => {
                    const formFileElements = [];

                    // Handle selectedFiles from form submission
                    if (orderData.selectedFiles?.engineeringDesign) {
                      formFileElements.push(
                        <div
                          key='form-engineering'
                          className='flex items-center justify-between rounded-lg border p-3'
                        >
                          <div className='flex items-center space-x-3'>
                            <FileText className='h-5 w-5 text-gray-500' />
                            <div>
                              <p className='font-medium'>
                                Engineering Design File
                              </p>
                              <p className='text-muted-foreground text-sm'>
                                {orderData.selectedFiles.engineeringDesign.name}{' '}
                                (
                                {(
                                  orderData.selectedFiles.engineeringDesign
                                    .size /
                                  1024 /
                                  1024
                                ).toFixed(2)}{' '}
                                MB)
                              </p>
                            </div>
                          </div>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              handleFileDownload(
                                orderData.selectedFiles?.engineeringDesign,
                                'engineering-design'
                              )
                            }
                          >
                            <Download className='mr-2 h-4 w-4' />
                            Download
                          </Button>
                        </div>
                      );
                    }

                    if (orderData.selectedFiles?.drawing2d) {
                      formFileElements.push(
                        <div
                          key='form-drawing2d'
                          className='flex items-center justify-between rounded-lg border p-3'
                        >
                          <div className='flex items-center space-x-3'>
                            <FileText className='h-5 w-5 text-gray-500' />
                            <div>
                              <p className='font-medium'>2D Drawing File</p>
                              <p className='text-muted-foreground text-sm'>
                                {orderData.selectedFiles.drawing2d.name} (
                                {(
                                  orderData.selectedFiles.drawing2d.size /
                                  1024 /
                                  1024
                                ).toFixed(2)}{' '}
                                MB)
                              </p>
                            </div>
                          </div>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              handleFileDownload(
                                orderData.selectedFiles?.drawing2d,
                                'drawing-2d'
                              )
                            }
                          >
                            <Download className='mr-2 h-4 w-4' />
                            Download
                          </Button>
                        </div>
                      );
                    }

                    if (orderData.selectedFiles?.advanced) {
                      formFileElements.push(
                        <div
                          key='form-advanced'
                          className='flex items-center justify-between rounded-lg border p-3'
                        >
                          <div className='flex items-center space-x-3'>
                            <FileText className='h-5 w-5 text-gray-500' />
                            <div>
                              <p className='font-medium'>
                                Advanced Documentation
                              </p>
                              <p className='text-muted-foreground text-sm'>
                                {orderData.selectedFiles.advanced.name} (
                                {(
                                  orderData.selectedFiles.advanced.size /
                                  1024 /
                                  1024
                                ).toFixed(2)}{' '}
                                MB)
                              </p>
                            </div>
                          </div>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              handleFileDownload(
                                orderData.selectedFiles?.advanced,
                                'advanced-doc'
                              )
                            }
                          >
                            <Download className='mr-2 h-4 w-4' />
                            Download
                          </Button>
                        </div>
                      );
                    }

                    return formFileElements.length > 0 ? (
                      <div className='space-y-2'>
                        <Label className='text-muted-foreground text-sm font-medium'>
                          Uploaded Files
                        </Label>
                        {formFileElements}
                      </div>
                    ) : null;
                  })()}

                {/* Other file sections */}
                {renderFileSection(
                  orderData.technicalDrawings,
                  'Technical Drawings'
                )}
                {renderFileSection(orderData.cadFiles, 'CAD Files')}
                {renderFileSection(
                  orderData.referenceImages,
                  'Reference Images'
                )}
                {renderFileSection(
                  orderData.materialCertificates,
                  'Material Certificates'
                )}
              </CardContent>
            </Card>
          );
        })()}

        {/* Additional Information */}
        {(orderData.previousExperience || orderData.additionalNotes) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Additional Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {orderData.previousExperience && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Previous Experience
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.previousExperience}
                  </p>
                </div>
              )}
              {orderData.additionalNotes && (
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Additional Notes
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {orderData.additionalNotes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Contact Information */}
        {(orderData.contactName ||
          orderData.contactEmail ||
          orderData.organizationName) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Contact Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                {orderData.contactName && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Contact Name
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.contactName}</p>
                  </div>
                )}
                {orderData.contactEmail && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Contact Email
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.contactEmail}</p>
                  </div>
                )}
                {orderData.contactPhone && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Contact Phone
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.contactPhone}</p>
                  </div>
                )}
                {orderData.organizationName && (
                  <div>
                    <Label className='text-muted-foreground text-sm font-medium'>
                      Organization
                    </Label>
                    <p className='mt-1 text-sm'>{orderData.organizationName}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
