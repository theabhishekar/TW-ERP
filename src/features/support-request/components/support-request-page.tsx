'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  IconPlus,
  IconSearch,
  IconRefresh,
  IconAlertCircle,
  IconClock,
  IconCheck,
  IconX,
  IconUser,
  IconCalendar,
  IconTag,
  IconExternalLink
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { ElapsedTime } from '@/components/ui/elapsed-time';
import { useRealtimeSupport } from '@/hooks/use-realtime-support';
import { getElapsedTimeColor } from '@/lib/utils/elapsed-time';

interface SupportRequest {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  category: string;
  relatedRecordId?: string | null;
  relatedRecordType?: string | null;
  relatedRecordSubType?: string | null;
  relatedRecordTitle?: string | null;
  projectStage?: string | null;
  requestedBy: {
    firstName: string;
    lastName: string;
    email: string;
  };
  assignedTo?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Priority removed - not used anymore

const statusColors = {
  OPEN: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200',
  IN_PROGRESS:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200',
  RESOLVED:
    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
  CLOSED: 'bg-muted text-muted-foreground'
};

const statusIcons = {
  OPEN: IconAlertCircle,
  IN_PROGRESS: IconClock,
  RESOLVED: IconCheck,
  CLOSED: IconX
};

export default function SupportRequestPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  // priority removed
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [resolveDialog, setResolveDialog] = useState<{
    isOpen: boolean;
    requestId: string;
    comments: string;
    targetStatus: string;
  }>({ isOpen: false, requestId: '', comments: '', targetStatus: '' });

  // Form states for creating new request (priority removed)
  const [newRequest, setNewRequest] = useState<{
    title: string;
    description: string;
    category: string;
  }>({
    title: '',
    description: '',
    category: ''
  });

  const fetchSupportRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/support-requests');
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
      } else {
        toast.error('Failed to fetch support requests');
      }
    } catch (error) {
      console.error('Error fetching support requests:', error);
      toast.error('Error loading support requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupportRequests();
  }, []);

  // Real-time updates
  useRealtimeSupport({
    onUpdate: fetchSupportRequests,
    enabled: true
  });

  const handleCreateRequest = async () => {
    try {
      if (
        !newRequest.title ||
        !newRequest.description ||
        !newRequest.category
      ) {
        toast.error('Please fill in all required fields');
        return;
      }

      const response = await fetch('/api/admin/support-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newRequest)
      });

      if (response.ok) {
        toast.success('Support request created successfully');
        setIsCreateModalOpen(false);
        setNewRequest({
          title: '',
          description: '',
          category: ''
        });
        fetchSupportRequests();
      } else {
        toast.error('Failed to create support request');
      }
    } catch (error) {
      console.error('Error creating support request:', error);
      toast.error('Error creating support request');
    }
  };

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    // Show dialog for RESOLVED or CLOSED status
    if (newStatus === 'RESOLVED' || newStatus === 'CLOSED') {
      setResolveDialog({
        isOpen: true,
        requestId,
        comments: '',
        targetStatus: newStatus
      });
      return;
    }

    try {
      const response = await fetch(`/api/admin/support-requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        toast.success('Status updated successfully');
        fetchSupportRequests();
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Error updating status');
    }
  };

  const handleResolveWithComments = async () => {
    try {
      const response = await fetch(
        `/api/admin/support-requests/${resolveDialog.requestId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: resolveDialog.targetStatus,
            comments: resolveDialog.comments
          })
        }
      );

      if (response.ok) {
        toast.success(
          `Request ${resolveDialog.targetStatus.toLowerCase()} successfully`
        );
        setResolveDialog({
          isOpen: false,
          requestId: '',
          comments: '',
          targetStatus: ''
        });
        fetchSupportRequests();
      } else {
        toast.error(
          `Failed to ${resolveDialog.targetStatus.toLowerCase()} request`
        );
      }
    } catch (error) {
      console.error('Error updating request:', error);
      toast.error('Error updating request');
    }
  };

  const filteredRequests = requests
    .filter((request) => {
      const matchesSearch =
        request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.requestedBy.firstName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        request.requestedBy.lastName
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === 'ALL' || request.status === selectedStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      // Sort by elapsed time (oldest first for urgent cases)
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return aTime - bTime;
    });

  const getRequestsByStatus = (status: string) => {
    const statusFiltered =
      status === 'ALL'
        ? filteredRequests
        : filteredRequests.filter((request) => request.status === status);
    // Sort by elapsed time (oldest first for urgent cases)
    return statusFiltered.sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return aTime - bTime;
    });
  };

  const RequestTable = ({ requests }: { requests: SupportRequest[] }) => {
    const [columnWidths, setColumnWidths] = useState({
      recordId: 120,
      projectName: 200,
      projectType: 100,
      client: 150,
      clientText: 160,
      projectStage: 140,
      waitingTime: 120,
      actions: 120
    });
    const resizingRef = useRef<{
      column: string;
      startX: number;
      startWidth: number;
    } | null>(null);

    const handleMouseDown = (e: React.MouseEvent, column: string) => {
      e.preventDefault();
      resizingRef.current = {
        column,
        startX: e.clientX,
        startWidth: columnWidths[column as keyof typeof columnWidths]
      };
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!resizingRef.current) return;
      const { column, startX, startWidth } = resizingRef.current;
      const diff = e.clientX - startX;
      const newWidth = Math.max(80, startWidth + diff);
      setColumnWidths((prev) => ({ ...prev, [column]: newWidth }));
    };

    const handleMouseUp = () => {
      resizingRef.current = null;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    return (
      <div className='overflow-x-auto'>
        <table
          className='border-border border-collapse border'
          style={{ minWidth: '100%' }}
        >
          <thead>
            <tr className='bg-muted/50'>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.recordId }}
              >
                Record ID
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'recordId')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.projectName }}
              >
                Project Name
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'projectName')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.projectType }}
              >
                Project Type
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'projectType')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.client }}
              >
                Client
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'client')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.clientText }}
              >
                Client Text
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'clientText')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.projectStage }}
              >
                Project Stage
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'projectStage')}
                />
              </th>
              <th
                className='border-border text-foreground relative border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.waitingTime }}
              >
                Waiting Time
                <div
                  className='hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize'
                  onMouseDown={(e) => handleMouseDown(e, 'waitingTime')}
                />
              </th>
              <th
                className='border-border text-foreground border px-4 py-3 text-left text-sm font-semibold'
                style={{ width: columnWidths.actions }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => {
              const StatusIcon = statusIcons[request.status];
              const urgencyColor = getElapsedTimeColor(request.createdAt);
              const isUrgent =
                urgencyColor === 'text-red-600' ||
                urgencyColor === 'text-orange-600';

              return (
                <tr
                  key={request.id}
                  className={`hover:bg-muted/50 ${isUrgent ? 'bg-red-50 dark:bg-red-950/20' : ''}`}
                >
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm font-medium'
                    style={{ width: columnWidths.recordId }}
                  >
                    <div className='truncate'>
                      {(() => {
                        if (request.relatedRecordId)
                          return request.relatedRecordId;
                        const orderMatch = (
                          request.description +
                          ' ' +
                          request.title
                        ).match(/TW\/[A-Z]+\/\d+\/\d+/);
                        if (orderMatch) return orderMatch[0];
                        return request.id.slice(0, 8);
                      })()}
                    </div>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.projectName }}
                  >
                    <div
                      className='truncate'
                      title={
                        request.relatedRecordTitle ||
                        request.title.replace(
                          /^Support for (Project|Order):\s*/,
                          ''
                        )
                      }
                    >
                      {request.relatedRecordTitle ||
                        request.title.replace(
                          /^Support for (Project|Order):\s*/,
                          ''
                        )}
                    </div>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.projectType }}
                  >
                    <Badge
                      className={
                        request.relatedRecordType === 'PROJECT' ||
                        request.title.includes('Project')
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }
                    >
                      {request.relatedRecordType === 'PROJECT' ||
                      request.title.includes('Project')
                        ? 'PD'
                        : 'FAB & MFG'}
                    </Badge>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.client }}
                  >
                    <div className='truncate'>
                      {request.requestedBy.firstName}{' '}
                      {request.requestedBy.lastName}
                    </div>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.clientText }}
                  >
                    <div className='flex flex-col gap-1'>
                      <div
                        className='max-w-full overflow-hidden break-all'
                        title={request.description}
                      >
                        {request.description}
                      </div>
                      <button
                        onClick={() =>
                          router.push(`/admin/support-request/${request.id}`)
                        }
                        className='flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800'
                        title='View full details'
                      >
                        <IconExternalLink className='h-3 w-3' />
                        View Details
                      </button>
                    </div>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.projectStage }}
                  >
                    <Badge className={statusColors[request.status]}>
                      <StatusIcon className='mr-1 h-3 w-3' />
                      {request.projectStage || request.status.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.waitingTime }}
                  >
                    <ElapsedTime createdAt={request.createdAt} />
                  </td>
                  <td
                    className='border-border text-foreground border px-4 py-3 text-sm'
                    style={{ width: columnWidths.actions }}
                  >
                    <Select
                      value={request.status}
                      onValueChange={(value) =>
                        handleStatusUpdate(request.id, value)
                      }
                    >
                      <SelectTrigger className='h-8 w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='OPEN'>Open</SelectItem>
                        <SelectItem value='IN_PROGRESS'>In Progress</SelectItem>
                        <SelectItem value='RESOLVED'>Resolved</SelectItem>
                        <SelectItem value='CLOSED'>Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className='container mx-auto p-6'>
        <div className='flex items-center justify-center py-8'>
          <div className='text-center'>
            <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
            <p className='text-muted-foreground'>Loading support requests...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto p-6'>
      <div className='flex flex-col gap-6'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <div className='flex items-center gap-4'>
              <h1 className='text-3xl font-bold'>Support Requests</h1>
              {(() => {
                const urgentCount = requests.filter((request) => {
                  const urgencyColor = getElapsedTimeColor(request.createdAt);
                  return (
                    urgencyColor === 'text-red-600' ||
                    urgencyColor === 'text-orange-600'
                  );
                }).length;
                return urgentCount > 0 ? (
                  <Badge className='border-red-200 bg-red-100 text-red-800'>
                    {urgentCount} Urgent
                  </Badge>
                ) : null;
              })()}
            </div>
            <p className='text-muted-foreground'>
              Manage and track support requests from users
            </p>
          </div>

          <div className='flex gap-2'>
            <Button onClick={fetchSupportRequests} variant='outline' size='sm'>
              <IconRefresh className='mr-2 h-4 w-4' />
              Refresh
            </Button>

            <Button
              onClick={() => router.push('/dashboard/crm-update-requests')}
              variant='outline'
              size='sm'
              className='bg-blue-50 hover:bg-blue-100'
            >
              CRM Update Requests
            </Button>

            <Button
              size='sm'
              variant='outline'
              onClick={async () => {
                // Create sample support request with related data
                const sampleRequest = {
                  title:
                    'Support for Order: carbon-fiber Manufacturing Order sdfg',
                  description:
                    'I need help with my carbon fiber manufacturing order. There seems to be an issue with the specifications.',
                  category: 'Order Support',
                  relatedRecordId: 'TW/FP/25/2441',
                  relatedRecordType: 'ORDER',
                  relatedRecordSubType: 'PART',
                  relatedRecordTitle: 'Carbon Fiber Manufacturing Order'
                };

                try {
                  const response = await fetch('/api/admin/support-requests', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(sampleRequest)
                  });

                  if (response.ok) {
                    toast.success('Sample request created');
                    fetchSupportRequests();
                  }
                } catch (error) {
                  console.error('Error creating sample:', error);
                }
              }}
            >
              Create Sample FAB&PRO Request
            </Button>

            <Button
              size='sm'
              variant='outline'
              onClick={async () => {
                // Create sample PD request
                const sampleRequest = {
                  title: 'Support for Project: Advanced Materials Research',
                  description:
                    'Need assistance with the advanced materials research project timeline and resource allocation.',
                  category: 'Project Support',
                  relatedRecordId: 'PD/2025/001',
                  relatedRecordType: 'PROJECT',
                  relatedRecordSubType: null,
                  relatedRecordTitle: 'Advanced Materials Research'
                };

                try {
                  const response = await fetch('/api/admin/support-requests', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(sampleRequest)
                  });

                  if (response.ok) {
                    toast.success('Sample PD request created');
                    fetchSupportRequests();
                  }
                } catch (error) {
                  console.error('Error creating sample:', error);
                }
              }}
            >
              Create Sample PD Request
            </Button>

            <Dialog
              open={isCreateModalOpen}
              onOpenChange={setIsCreateModalOpen}
            >
              <DialogTrigger asChild>
                <Button size='sm'>
                  <IconPlus className='mr-2 h-4 w-4' />
                  New Request
                </Button>
              </DialogTrigger>
              <DialogContent className='sm:max-w-md'>
                <DialogHeader>
                  <DialogTitle>Create Support Request</DialogTitle>
                  <DialogDescription>
                    Create a new support request for internal tracking
                  </DialogDescription>
                </DialogHeader>

                <div className='space-y-4'>
                  <div>
                    <Label htmlFor='title'>Title *</Label>
                    <Input
                      id='title'
                      value={newRequest.title}
                      onChange={(e) =>
                        setNewRequest({ ...newRequest, title: e.target.value })
                      }
                      placeholder='Brief description of the issue'
                    />
                  </div>

                  <div>
                    <Label htmlFor='category'>Category *</Label>
                    <Input
                      id='category'
                      value={newRequest.category}
                      onChange={(e) =>
                        setNewRequest({
                          ...newRequest,
                          category: e.target.value
                        })
                      }
                      placeholder='e.g., Technical, Account, Billing'
                    />
                  </div>

                  {/* Priority field removed */}

                  <div>
                    <Label htmlFor='description'>Description *</Label>
                    <Textarea
                      id='description'
                      value={newRequest.description}
                      onChange={(e) =>
                        setNewRequest({
                          ...newRequest,
                          description: e.target.value
                        })
                      }
                      placeholder='Detailed description of the issue'
                      rows={4}
                    />
                  </div>

                  <div className='flex gap-2 pt-4'>
                    <Button onClick={handleCreateRequest} className='flex-1'>
                      Create Request
                    </Button>
                    <Button
                      variant='outline'
                      onClick={() => setIsCreateModalOpen(false)}
                      className='flex-1'
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className='pt-6'>
            <div className='flex flex-col gap-4 sm:flex-row'>
              <div className='flex-1'>
                <div className='relative'>
                  <IconSearch className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform' />
                  <Input
                    placeholder='Search requests...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='pl-10'
                  />
                </div>
              </div>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className='w-40'>
                  <SelectValue placeholder='All Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>All Status</SelectItem>
                  <SelectItem value='OPEN'>Open</SelectItem>
                  <SelectItem value='IN_PROGRESS'>In Progress</SelectItem>
                  <SelectItem value='RESOLVED'>Resolved</SelectItem>
                  <SelectItem value='CLOSED'>Closed</SelectItem>
                </SelectContent>
              </Select>

              {/* Priority filter removed */}
            </div>
          </CardContent>
        </Card>

        {/* Support Requests Tabs */}
        <Tabs defaultValue='all' className='w-full'>
          <TabsList className='grid w-full grid-cols-5'>
            <TabsTrigger value='all'>
              All ({filteredRequests.length})
            </TabsTrigger>
            <TabsTrigger value='OPEN'>
              Open ({getRequestsByStatus('OPEN').length})
            </TabsTrigger>
            <TabsTrigger value='IN_PROGRESS'>
              In Progress ({getRequestsByStatus('IN_PROGRESS').length})
            </TabsTrigger>
            <TabsTrigger value='RESOLVED'>
              Resolved ({getRequestsByStatus('RESOLVED').length})
            </TabsTrigger>
            <TabsTrigger value='CLOSED'>
              Closed ({getRequestsByStatus('CLOSED').length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value='all' className='mt-6'>
            {filteredRequests.length === 0 ? (
              <Card>
                <CardContent className='py-8 text-center'>
                  <p className='text-muted-foreground'>
                    No support requests found
                  </p>
                </CardContent>
              </Card>
            ) : (
              <RequestTable requests={filteredRequests} />
            )}
          </TabsContent>

          {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((status) => (
            <TabsContent key={status} value={status} className='mt-6'>
              {getRequestsByStatus(status).length === 0 ? (
                <Card>
                  <CardContent className='py-8 text-center'>
                    <p className='text-muted-foreground'>
                      No {status.toLowerCase().replace('_', ' ')} requests found
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <RequestTable requests={getRequestsByStatus(status)} />
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Resolve Dialog */}
        <Dialog
          open={resolveDialog.isOpen}
          onOpenChange={(open) =>
            setResolveDialog((prev) => ({ ...prev, isOpen: open }))
          }
        >
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>
                {resolveDialog.targetStatus === 'CLOSED' ? 'Close' : 'Resolve'}{' '}
                Support Request
              </DialogTitle>
              <DialogDescription>
                Add comments about the{' '}
                {resolveDialog.targetStatus === 'CLOSED'
                  ? 'closure'
                  : 'resolution'}{' '}
                before marking as {resolveDialog.targetStatus.toLowerCase()}
              </DialogDescription>
            </DialogHeader>

            <div className='space-y-4'>
              <div>
                <Label htmlFor='resolve-comments'>
                  {resolveDialog.targetStatus === 'CLOSED'
                    ? 'Closure'
                    : 'Resolution'}{' '}
                  Comments
                </Label>
                <Textarea
                  id='resolve-comments'
                  value={resolveDialog.comments}
                  onChange={(e) =>
                    setResolveDialog((prev) => ({
                      ...prev,
                      comments: e.target.value
                    }))
                  }
                  placeholder={`Describe how the issue was ${resolveDialog.targetStatus === 'CLOSED' ? 'closed' : 'resolved'}...`}
                  rows={4}
                />
              </div>

              <div className='flex gap-2 pt-4'>
                <Button onClick={handleResolveWithComments} className='flex-1'>
                  Mark as{' '}
                  {resolveDialog.targetStatus === 'CLOSED'
                    ? 'Closed'
                    : 'Resolved'}
                </Button>
                <Button
                  variant='outline'
                  onClick={() =>
                    setResolveDialog({
                      isOpen: false,
                      requestId: '',
                      comments: '',
                      targetStatus: ''
                    })
                  }
                  className='flex-1'
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
