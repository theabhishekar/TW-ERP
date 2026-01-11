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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FabProOrder } from '@/types/dashboard';
import { Package, FileText, Settings, AlertCircle } from 'lucide-react';

interface PartsDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: FabProOrder | null;
}

export default function PartsDetailsModal({
  isOpen,
  onClose,
  order
}: PartsDetailsModalProps) {
  if (!order) return null;

  const parts = order.parts || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-6xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Package className='h-5 w-5' />
            Parts Details - {order.orderName}
          </DialogTitle>
          <div className='text-muted-foreground text-sm'>
            Order ID: {order.orderId} | Status: {order.status}
          </div>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className='grid grid-cols-1 gap-4 md:grid-cols-3'>
              <div>
                <h4 className='font-medium text-gray-600'>Total Parts</h4>
                <p className='text-2xl font-bold text-blue-600'>
                  {parts.length}
                </p>
              </div>
              <div>
                <h4 className='font-medium text-gray-600'>Total Quantity</h4>
                <p className='text-2xl font-bold text-green-600'>
                  {parts.reduce(
                    (sum, part) => sum + parseInt(part.quantity || '0'),
                    0
                  )}
                </p>
              </div>
              <div>
                <h4 className='font-medium text-gray-600'>Status</h4>
                <Badge variant='outline' className='text-sm'>
                  {order.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Parts List */}
          <div className='space-y-4'>
            <h3 className='text-lg font-semibold'>Parts List</h3>
            {parts.map((part, index) => (
              <Card key={part.id} className='border-l-4 border-l-blue-500'>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-md flex items-center gap-2'>
                    <Package className='h-4 w-4' />
                    Part {index + 1}: {part.partName || 'Unnamed Part'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                    {/* Basic Info */}
                    <div className='space-y-3'>
                      <div>
                        <h5 className='font-medium text-gray-600'>Quantity</h5>
                        <p className='text-lg font-semibold'>{part.quantity}</p>
                      </div>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Material Type
                        </h5>
                        <p>
                          {part.materialType === 'other'
                            ? `Other: ${part.customMaterialType || part.materialGrade || 'Not specified'}`
                            : part.materialType || 'Not specified'}
                        </p>
                      </div>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Material Grade
                        </h5>
                        <p>{part.materialGrade || 'Not specified'}</p>
                      </div>
                    </div>

                    {/* Process Info */}
                    <div className='space-y-3'>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Process Flow
                        </h5>
                        <p>{part.processFlow || 'Not specified'}</p>
                      </div>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Sub Process
                        </h5>
                        <p>{part.subProcess || 'Not specified'}</p>
                      </div>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Post Processing
                        </h5>
                        <p>{part.postProcessing || 'Not specified'}</p>
                      </div>
                    </div>

                    {/* Quality & Notes */}
                    <div className='space-y-3'>
                      <div>
                        <h5 className='font-medium text-gray-600'>
                          Requires QC
                        </h5>
                        <Badge
                          variant={
                            part.requiresQC === 'yes' ? 'default' : 'secondary'
                          }
                          className='text-xs'
                        >
                          {part.requiresQC === 'yes' ? 'Yes' : 'No'}
                        </Badge>
                      </div>
                      {part.qcNotes && (
                        <div>
                          <h5 className='text-muted-foreground font-medium'>
                            QC Notes
                          </h5>
                          <p className='bg-muted/50 text-foreground rounded border p-2 text-sm'>
                            {part.qcNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Process Steps */}
                  {part.processSteps &&
                    part.processSteps.some((step) => step.step.trim()) && (
                      <div className='mt-4 border-t pt-4'>
                        <h5 className='mb-2 flex items-center gap-2 font-medium text-gray-600'>
                          <Settings className='h-4 w-4' />
                          Process Steps
                        </h5>
                        <div className='space-y-2'>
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

                  {/* Drive Links */}
                  {part.driveLinks &&
                    ((part.driveLinks.advanced &&
                      part.driveLinks.advanced.length > 0) ||
                      (part.driveLinks.drawing2d &&
                        part.driveLinks.drawing2d.length > 0) ||
                      (part.driveLinks.engineeringDesign &&
                        part.driveLinks.engineeringDesign.length > 0)) && (
                      <div className='mt-4 border-t pt-4'>
                        <h5 className='mb-2 flex items-center gap-2 font-medium text-gray-600'>
                          <FileText className='h-4 w-4' />
                          Shared Drive Links
                        </h5>
                        <div className='space-y-2'>
                          {part.driveLinks.engineeringDesign &&
                            part.driveLinks.engineeringDesign.length > 0 && (
                              <div className='space-y-2'>
                                {part.driveLinks.engineeringDesign.map(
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
                                )}
                              </div>
                            )}
                          {part.driveLinks.drawing2d &&
                            part.driveLinks.drawing2d.length > 0 && (
                              <div className='space-y-2'>
                                <p className='text-sm font-medium'>
                                  2D Drawing File *
                                </p>
                                {part.driveLinks.drawing2d.map(
                                  (link, index) => (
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
                          {part.driveLinks.advanced &&
                            part.driveLinks.advanced.length > 0 && (
                              <div className='rounded-md border p-3'>
                                <div className='space-y-2'>
                                  <p className='text-sm font-medium'>
                                    Advanced Documentation
                                  </p>
                                  <div className='space-y-1'>
                                    {part.driveLinks.advanced.map(
                                      (link, index) => (
                                        <div
                                          key={index}
                                          className='flex items-center justify-between'
                                        >
                                          <p className='text-muted-foreground text-sm'>
                                            Advanced Doc {index + 1}:{' '}
                                            {link.substring(0, 40)}
                                            {link.length > 40 ? '...' : ''}
                                          </p>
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
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                        </div>
                      </div>
                    )}

                  {/* Legacy Files (fallback for backward compatibility) */}
                  {!part.driveLinks &&
                    part.files &&
                    (part.files.advanced ||
                      part.files.drawing2d ||
                      part.files.engineeringDesign) && (
                      <div className='mt-4 border-t pt-4'>
                        <h5 className='mb-2 flex items-center gap-2 font-medium text-gray-600'>
                          <FileText className='h-4 w-4' />
                          Attached Files
                        </h5>
                        <div className='grid grid-cols-1 gap-2 md:grid-cols-3'>
                          {part.files.advanced && (
                            <div className='flex items-center gap-2 text-sm'>
                              <FileText className='h-3 w-3' />
                              Advanced: {part.files.advanced.name}
                            </div>
                          )}
                          {part.files.drawing2d && (
                            <div className='flex items-center gap-2 text-sm'>
                              <FileText className='h-3 w-3' />
                              2D Drawing: {part.files.drawing2d.name}
                            </div>
                          )}
                          {part.files.engineeringDesign && (
                            <div className='flex items-center gap-2 text-sm'>
                              <FileText className='h-3 w-3' />
                              Engineering: {part.files.engineeringDesign.name}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Action Buttons */}
          <div className='flex justify-end space-x-3 border-t pt-4'>
            <Button variant='outline' onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
