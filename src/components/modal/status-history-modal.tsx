'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CalendarIcon, UserIcon, History } from 'lucide-react';
import { format } from 'date-fns';
import { ClientOnly } from '@/components/client-only';

interface StatusTransition {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  notes: string | null;
  createdAt: Date;
  changedBy: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface Project {
  id: string;
  title: string;
  status: string;
  createdAt: Date;
  type: 'project' | 'order';
}

interface StatusHistoryModalProps {
  projects: Project[];
  orders: Project[];
  userId: string;
}

const statusLabels = {
  // Database statuses
  RFQ_SUBMITTED: 'RFQ Submitted',
  QUOTE_SUBMITTED: 'Quote Submitted',
  PAYMENT_PENDING: 'Payment Pending',
  FABRICATION: 'Fabrication',
  COMPLETE: 'Complete',
  CLOSED: 'Closed',
  // Dashboard display statuses (keeping for backward compatibility)
  'RFQ Submitted': 'RFQ Submitted',
  'Quote Submitted': 'Quote Submitted',
  'Payment Pending': 'Payment Pending',
  Fabrication: 'Fabrication',
  Complete: 'Complete',
  Closed: 'Closed'
};

const statusColors = {
  // Database statuses
  RFQ_SUBMITTED: 'bg-blue-100 text-blue-800',
  QUOTE_SUBMITTED: 'bg-purple-100 text-purple-800',
  PAYMENT_PENDING: 'bg-orange-100 text-orange-800',
  FABRICATION: 'bg-yellow-100 text-yellow-800',
  COMPLETE: 'bg-green-100 text-green-800',
  CLOSED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
  // Dashboard display statuses
  'RFQ Submitted': 'bg-blue-100 text-blue-800',
  'Quote Submitted': 'bg-purple-100 text-purple-800',
  'Payment Pending': 'bg-orange-100 text-orange-800',
  Fabrication: 'bg-yellow-100 text-yellow-800',
  Complete: 'bg-green-100 text-green-800',
  Closed: 'bg-gray-100 text-gray-800'
};

export function StatusHistoryModal({
  projects,
  orders,
  userId
}: StatusHistoryModalProps) {
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [transitions, setTransitions] = useState<StatusTransition[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Combine projects and orders into a single list
  const allItems = [
    ...projects.map((p) => ({ ...p, type: 'project' as const })),
    ...orders.map((o) => ({ ...o, type: 'order' as const }))
  ];

  const fetchStatusHistory = async (itemId: string) => {
    setLoading(true);
    try {
      // Find if this is a project or order
      const selectedItem = allItems.find((item) => item.id === itemId);

      if (!selectedItem) {
        setTransitions([]);
        return;
      }

      if (selectedItem.type === 'project') {
        const response = await fetch(`/api/projects/${itemId}/transitions`);
        if (response.ok) {
          const data = await response.json();
          // API returns statusTransitions directly, not wrapped in transitions property
          setTransitions(Array.isArray(data) ? data : []);
        } else {
          console.error(
            'Failed to fetch status history',
            await response.text()
          );
          setTransitions([]);
        }
      } else if (selectedItem.type === 'order') {
        // Orders don't have status transitions tracking yet
        // Show empty transitions array - we'll add a message in the UI
        setTransitions([]);
      }
    } catch (error) {
      console.error('Error fetching status history:', error);
      setTransitions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleItemSelect = (itemId: string) => {
    setSelectedProject(itemId);
    if (itemId) {
      fetchStatusHistory(itemId);
    } else {
      setTransitions([]);
    }
  };

  const selectedProjectData = allItems.find((p) => p.id === selectedProject);

  return (
    <ClientOnly>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant='outline' className='flex items-center gap-2'>
            <History className='h-4 w-4' />
            View Status History
          </Button>
        </DialogTrigger>
        <DialogContent className='flex max-h-[80vh] max-w-2xl flex-col overflow-hidden'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <History className='h-5 w-5' />
              Status History
            </DialogTitle>
            <DialogDescription>
              View the timeline of status changes for your projects and orders
            </DialogDescription>
          </DialogHeader>

          <div className='flex-1 space-y-4 overflow-auto'>
            {/* Project Selection */}
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Select Project or Order:
              </label>
              <select
                value={selectedProject}
                onChange={(e) => handleItemSelect(e.target.value)}
                className='w-full rounded-md border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
              >
                <option value=''>Choose a project or order...</option>
                {projects.length > 0 && (
                  <optgroup label='Projects'>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title} -{' '}
                        {statusLabels[
                          project.status as keyof typeof statusLabels
                        ] || project.status}
                      </option>
                    ))}
                  </optgroup>
                )}
                {orders.length > 0 && (
                  <optgroup label='Orders'>
                    {orders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.title} -{' '}
                        {statusLabels[
                          order.status as keyof typeof statusLabels
                        ] || order.status}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* Project Details */}
            {selectedProjectData && (
              <div className='rounded-lg bg-gray-50 p-4'>
                <h3 className='text-lg font-semibold'>
                  {selectedProjectData.title}
                </h3>
                <div className='mt-2 flex items-center gap-4'>
                  <Badge
                    className={
                      statusColors[
                        selectedProjectData.status as keyof typeof statusColors
                      ]
                    }
                  >
                    {statusLabels[
                      selectedProjectData.status as keyof typeof statusLabels
                    ] || selectedProjectData.status}
                  </Badge>
                  <span className='flex items-center gap-1 text-sm text-gray-600'>
                    <CalendarIcon className='h-4 w-4' />
                    Created:{' '}
                    {format(
                      new Date(selectedProjectData.createdAt),
                      'MMM dd, yyyy'
                    )}
                  </span>
                  <Badge variant='secondary'>
                    {selectedProjectData.type === 'order' ? 'Order' : 'Project'}
                  </Badge>
                </div>
              </div>
            )}

            {/* Status Timeline */}
            {selectedProject && (
              <div className='space-y-4'>
                <Separator />
                <h4 className='font-semibold'>Status Timeline</h4>

                {loading ? (
                  <div className='py-8 text-center'>
                    <div className='mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500'></div>
                    <p className='mt-2 text-sm text-gray-600'>
                      Loading status history...
                    </p>
                  </div>
                ) : transitions.length > 0 ? (
                  <div className='space-y-4'>
                    {transitions.map((transition, index) => (
                      <div key={transition.id} className='relative pb-4 pl-6'>
                        {/* Timeline line */}
                        {index < transitions.length - 1 && (
                          <div className='absolute top-6 left-2 h-full w-0.5 bg-gray-200'></div>
                        )}

                        {/* Timeline dot */}
                        <div className='absolute top-1 left-0 h-4 w-4 rounded-full border-2 border-white bg-blue-500 shadow'></div>

                        {/* Content */}
                        <div className='rounded-lg border bg-white p-4'>
                          <div className='mb-2 flex items-center justify-between'>
                            <div className='flex items-center gap-2'>
                              {transition.fromStatus && (
                                <>
                                  <Badge
                                    className={
                                      statusColors[
                                        transition.fromStatus as keyof typeof statusColors
                                      ]
                                    }
                                  >
                                    {statusLabels[
                                      transition.fromStatus as keyof typeof statusLabels
                                    ] || transition.fromStatus}
                                  </Badge>
                                  <span className='text-gray-400'>→</span>
                                </>
                              )}
                              <Badge
                                className={
                                  statusColors[
                                    transition.toStatus as keyof typeof statusColors
                                  ]
                                }
                              >
                                {statusLabels[
                                  transition.toStatus as keyof typeof statusLabels
                                ] || transition.toStatus}
                              </Badge>
                            </div>
                            <span className='flex items-center gap-1 text-sm text-gray-500'>
                              <CalendarIcon className='h-3 w-3' />
                              {format(
                                new Date(transition.createdAt),
                                'MMM dd, yyyy HH:mm'
                              )}
                            </span>
                          </div>

                          <div className='flex items-center gap-2 text-sm text-gray-600'>
                            <UserIcon className='h-3 w-3' />
                            <span>
                              Updated by {transition.changedBy.firstName}{' '}
                              {transition.changedBy.lastName}
                            </span>
                          </div>

                          {transition.notes && (
                            <div className='mt-2 rounded bg-gray-50 p-2 text-sm'>
                              <strong>Notes:</strong> {transition.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className='py-8 text-center text-gray-500'>
                    <History className='mx-auto mb-2 h-12 w-12 text-gray-300' />
                    {selectedProjectData?.type === 'order' ? (
                      <div>
                        <p>
                          Status history tracking is not yet available for
                          orders.
                        </p>
                        <p className='mt-1 text-sm'>
                          Current status:{' '}
                          <Badge
                            className={
                              statusColors[
                                selectedProjectData.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {statusLabels[
                              selectedProjectData.status as keyof typeof statusLabels
                            ] || selectedProjectData.status}
                          </Badge>
                        </p>
                      </div>
                    ) : (
                      <p>No status changes recorded for this project yet.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </ClientOnly>
  );
}
