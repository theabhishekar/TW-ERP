// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  Circle,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

interface Project {
  id: string;
  title: string;
  projectNumber: string;
  status: string;
  serviceType: string;
  createdAt: string;
  type: 'project';
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  serviceType: string;
  createdAt: string;
  type: 'order';
  project: {
    title: string;
  };
}

interface StatusTransition {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  notes: string | null;
  createdAt: string;
  changedBy: {
    firstName: string;
    lastName: string;
    role: string;
  };
}

const PROJECT_STAGES = [
  'RFQ_SUBMITTED',
  'QUOTE_SUBMITTED',
  'PAYMENT_PENDING',
  'FABRICATION',
  'COMPLETE',
  'CLOSED'
];

const STAGE_LABELS = {
  RFQ_SUBMITTED: 'RFQ Submitted',
  QUOTE_SUBMITTED: 'Quote Submitted',
  PAYMENT_PENDING: 'Payment Pending',
  FABRICATION: 'Fabrication',
  COMPLETE: 'Complete',
  CLOSED: 'Closed'
};

export default function StatusHistoryPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedItem, setSelectedItem] = useState<Project | Order | null>(
    null
  );
  const [statusHistory, setStatusHistory] = useState<StatusTransition[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    fetchUserProjectsAndOrders();
  }, []);

  const fetchUserProjectsAndOrders = async () => {
    try {
      const response = await fetch('/api/user/status-history');

      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || []);
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to fetch projects and orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusHistory = async (item: Project | Order) => {
    setHistoryLoading(true);
    try {
      const endpoint =
        item.type === 'project'
          ? `/api/projects/${item.id}/transitions`
          : `/api/orders/${item.id}/transitions`;

      const response = await fetch(endpoint);
      if (response.ok) {
        const transitions = await response.json();
        setStatusHistory(transitions);
      } else {
        setStatusHistory([]);
      }
    } catch (error) {
      console.error('Failed to fetch status history:', error);
      setStatusHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSelectItem = (item: Project | Order) => {
    setSelectedItem(item);
    fetchStatusHistory(item);
  };

  const getStatusInfo = (stage: string) => {
    const transition = statusHistory.find((t) => t.toStatus === stage);
    const isCurrentStatus = selectedItem?.status === stage;
    const isCompleted = transition !== undefined;

    // Determine the effective date, time, and changed by info
    let effectiveDate = null;
    let effectiveTime = null;
    let effectiveChangedBy = transition?.changedBy;

    if (transition) {
      // If we have a transition record, use its actual timestamp
      effectiveDate = format(new Date(transition.createdAt), 'MMM dd, yyyy');
      effectiveTime = format(new Date(transition.createdAt), 'hh:mm a');
    } else if (stage === 'RFQ_SUBMITTED' && selectedItem) {
      // Special case: RFQ_SUBMITTED always uses project creation date if no transition exists
      effectiveDate = format(new Date(selectedItem.createdAt), 'MMM dd, yyyy');
      effectiveTime = format(new Date(selectedItem.createdAt), 'hh:mm a');
      effectiveChangedBy = {
        firstName: 'System',
        lastName: '',
        role: 'SYSTEM'
      };
    }

    return {
      isCompleted: isCompleted || (stage === 'RFQ_SUBMITTED' && !!selectedItem),
      isCurrentStatus,
      transition,
      date: effectiveDate,
      time: effectiveTime,
      changedBy: effectiveChangedBy
    };
  };

  const getStatusIcon = (isCompleted: boolean, isCurrentStatus: boolean) => {
    if (isCompleted) {
      return <CheckCircle className='h-5 w-5 text-green-500' />;
    }
    if (isCurrentStatus) {
      return <AlertCircle className='h-5 w-5 text-blue-500' />;
    }
    return <Circle className='h-5 w-5 text-gray-300' />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RFQ_SUBMITTED':
        return 'bg-blue-100 text-blue-800';
      case 'QUOTE_SUBMITTED':
        return 'bg-purple-100 text-purple-800';
      case 'PAYMENT_PENDING':
        return 'bg-orange-100 text-orange-800';
      case 'FABRICATION':
        return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETE':
        return 'bg-green-100 text-green-800';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <PageContainer scrollable>
        <div className='flex min-h-[400px] items-center justify-center'>
          <div className='text-center'>
            <div className='border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2'></div>
            <p className='text-muted-foreground'>
              Loading your projects and orders...
            </p>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer scrollable>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex items-center gap-4'>
          <Link href='/dashboard/user-dashboard'>
            <Button
              variant='ghost'
              size='sm'
              className='flex items-center justify-center p-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
          </Link>
          <div>
            <h1 className='text-3xl font-bold'>Status History</h1>
            <p className='text-muted-foreground'>
              Track the progress of your projects and orders
            </p>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          {/* Project/Order Selection */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Clock className='h-5 w-5' />
                Select Project or Order
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {projects.length === 0 && orders.length === 0 ? (
                <p className='text-muted-foreground py-8 text-center'>
                  No projects or orders found
                </p>
              ) : (
                <>
                  {projects.length > 0 && (
                    <div>
                      <h3 className='text-muted-foreground mb-3 text-sm font-semibold'>
                        PROJECTS
                      </h3>
                      <div className='space-y-2'>
                        {projects.map((project: any) => (
                          <div
                            key={project.id}
                            className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                              selectedItem?.id === project.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => handleSelectItem(project)}
                          >
                            <div className='flex items-center justify-between'>
                              <div>
                                <p className='font-medium'>{project.title}</p>
                                <p className='text-muted-foreground text-sm'>
                                  {project.projectNumber} •{' '}
                                  {project.serviceType.replace('_', ' ')}
                                </p>
                              </div>
                              <Badge className={getStatusColor(project.status)}>
                                {
                                  STAGE_LABELS[
                                    project.status as keyof typeof STAGE_LABELS
                                  ]
                                }
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {orders.length > 0 && (
                    <div>
                      <h3 className='text-muted-foreground mb-3 text-sm font-semibold'>
                        ORDERS
                      </h3>
                      <div className='space-y-2'>
                        {orders.map((order: any) => (
                          <div
                            key={order.id}
                            className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                              selectedItem?.id === order.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => handleSelectItem(order)}
                          >
                            <div className='flex items-center justify-between'>
                              <div>
                                <p className='font-medium'>
                                  {order.project.title}
                                </p>
                                <p className='text-muted-foreground text-sm'>
                                  {order.orderNumber} •{' '}
                                  {order.serviceType.replace('_', ' ')}
                                </p>
                              </div>
                              <Badge className={getStatusColor(order.status)}>
                                {
                                  STAGE_LABELS[
                                    order.status as keyof typeof STAGE_LABELS
                                  ]
                                }
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Status Timeline</CardTitle>
              {selectedItem && (
                <p className='text-muted-foreground text-sm'>
                  {selectedItem.type === 'project'
                    ? `${selectedItem.title} (${(selectedItem as Project).projectNumber})`
                    : `${(selectedItem as Order).project.title} (${(selectedItem as Order).orderNumber})`}
                </p>
              )}
            </CardHeader>
            <CardContent>
              {!selectedItem ? (
                <p className='text-muted-foreground py-8 text-center'>
                  Select a project or order to view its status history
                </p>
              ) : historyLoading ? (
                <div className='flex items-center justify-center py-8'>
                  <div className='border-primary h-6 w-6 animate-spin rounded-full border-b-2'></div>
                </div>
              ) : (
                <div className='space-y-4'>
                  {PROJECT_STAGES.map((stage, index) => {
                    const statusInfo = getStatusInfo(stage);
                    const isLast = index === PROJECT_STAGES.length - 1;

                    return (
                      <div key={stage} className='relative'>
                        <div className='flex items-start gap-4'>
                          <div className='flex flex-col items-center'>
                            {getStatusIcon(
                              statusInfo.isCompleted,
                              statusInfo.isCurrentStatus
                            )}
                            {!isLast && (
                              <div
                                className={`mt-2 h-12 w-px ${
                                  statusInfo.isCompleted
                                    ? 'bg-green-200'
                                    : 'bg-gray-200'
                                }`}
                              />
                            )}
                          </div>
                          <div className='min-w-0 flex-1 pb-8'>
                            <div className='flex items-center justify-between'>
                              <p
                                className={`font-medium ${
                                  statusInfo.isCompleted
                                    ? 'text-foreground'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {
                                  STAGE_LABELS[
                                    stage as keyof typeof STAGE_LABELS
                                  ]
                                }
                              </p>
                              {statusInfo.isCurrentStatus && (
                                <Badge variant='outline' className='text-xs'>
                                  Current
                                </Badge>
                              )}
                            </div>
                            {statusInfo.isCompleted ? (
                              <div className='text-muted-foreground space-y-1 text-sm'>
                                <p>
                                  {statusInfo.time
                                    ? `${statusInfo.date} at ${statusInfo.time}`
                                    : statusInfo.date}
                                </p>
                                <p>
                                  {statusInfo.changedBy?.role === 'SYSTEM' &&
                                  statusInfo.changedBy?.firstName === 'System'
                                    ? 'Created automatically'
                                    : statusInfo.changedBy?.firstName ===
                                        'Unknown'
                                      ? 'Status passed (exact time not recorded)'
                                      : `Updated by ${statusInfo.changedBy?.firstName} ${statusInfo.changedBy?.lastName}`}
                                </p>
                                {statusInfo.transition?.notes && (
                                  <p className='bg-muted rounded p-2 text-xs'>
                                    Note: {statusInfo.transition.notes}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className='text-muted-foreground text-sm italic'>
                                Not moved yet
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
