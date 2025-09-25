'use client';

import { useState, useEffect } from 'react';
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
  IconTag
} from '@tabler/icons-react';

interface SupportRequest {
  id: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  category: string;
  relatedRecordId?: string | null;
  relatedRecordType?: string | null;
  relatedRecordSubType?: string | null;
  relatedRecordTitle?: string | null;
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

const priorityColors = {
  LOW: 'bg-green-100 text-green-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800'
};

const statusColors = {
  OPEN: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-purple-100 text-purple-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-800'
};

const statusIcons = {
  OPEN: IconAlertCircle,
  IN_PROGRESS: IconClock,
  RESOLVED: IconCheck,
  CLOSED: IconX
};

export default function SupportRequestPage() {
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form states for creating new request
  const [newRequest, setNewRequest] = useState<{
    title: string;
    description: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    category: string;
  }>({
    title: '',
    description: '',
    priority: 'MEDIUM',
    category: ''
  });

  useEffect(() => {
    fetchSupportRequests();
  }, []);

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
          priority: 'MEDIUM',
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

  const filteredRequests = requests.filter((request) => {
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
    const matchesPriority =
      selectedPriority === 'ALL' || request.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getRequestsByStatus = (status: string) => {
    if (status === 'ALL') return filteredRequests;
    return filteredRequests.filter((request) => request.status === status);
  };

  const RequestCard = ({ request }: { request: SupportRequest }) => {
    const StatusIcon = statusIcons[request.status];

    return (
      <Card className='mb-4 transition-shadow hover:shadow-md'>
        <CardHeader className='pb-3'>
          <div className='flex items-start justify-between'>
            <div className='flex-1'>
              {/* Record ID prominently displayed at top */}
              <div className='mb-3'>
                <Badge
                  variant='outline'
                  className='px-3 py-1 text-lg font-semibold'
                >
                  Record ID:{' '}
                  {(() => {
                    // If we have relatedRecordId, use it
                    if (request.relatedRecordId) return request.relatedRecordId;

                    // Try to extract order ID from description or title
                    const orderMatch = (
                      request.description +
                      ' ' +
                      request.title
                    ).match(/TW\/[A-Z]+\/\d+\/\d+/);
                    if (orderMatch) return orderMatch[0];

                    // Fallback to database ID
                    return request.id;
                  })()}
                </Badge>
              </div>

              {/* Project Type and Related Information */}
              <div className='mb-3 space-y-2'>
                {(request.relatedRecordType ||
                  request.title.includes('Order')) && (
                  <div className='flex flex-wrap items-center gap-2'>
                    <Badge className='border-blue-200 bg-blue-100 text-blue-800'>
                      {request.relatedRecordType === 'PROJECT'
                        ? 'PD'
                        : 'FAB & PRO'}
                    </Badge>

                    {request.relatedRecordTitle && (
                      <span className='text-sm font-medium text-gray-700'>
                        {request.relatedRecordTitle}
                      </span>
                    )}

                    {(request.relatedRecordType === 'ORDER' ||
                      request.title.includes('Order')) &&
                      request.relatedRecordSubType && (
                        <Badge
                          variant='secondary'
                          className='border-green-200 bg-green-100 text-green-800'
                        >
                          {request.relatedRecordSubType}
                        </Badge>
                      )}
                  </div>
                )}
              </div>

              {/* Support Request Title - Updated to show correct project type */}
              <CardTitle className='mb-2 text-lg text-gray-800'>
                {request.relatedRecordType === 'PROJECT'
                  ? 'Support for PD'
                  : request.relatedRecordType === 'ORDER' ||
                      request.title.includes('Order')
                    ? 'Support for FAB & PRO'
                    : request.title}
              </CardTitle>
            </div>

            <div className='flex flex-col items-end gap-2'>
              <Badge className={priorityColors[request.priority]}>
                {request.priority}
              </Badge>
              <Badge className={statusColors[request.status]}>
                <StatusIcon className='mr-1 h-3 w-3' />
                {request.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* User Query Text */}
          <div className='mb-4 rounded-lg border-l-4 border-blue-500 bg-gray-50 p-3'>
            <p className='text-sm whitespace-pre-wrap text-gray-700'>
              {request.description}
            </p>
          </div>

          {/* Record Details */}
          <div className='grid grid-cols-1 gap-4 text-sm text-gray-600 md:grid-cols-2'>
            <div className='flex items-center gap-2'>
              <IconUser className='h-4 w-4' />
              <span>
                {request.requestedBy.firstName} {request.requestedBy.lastName}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <IconTag className='h-4 w-4' />
              <span>{request.category}</span>
            </div>
            <div className='flex items-center gap-2'>
              <IconCalendar className='h-4 w-4' />
              <span>{new Date(request.createdAt).toLocaleDateString()}</span>
            </div>
            {request.assignedTo && (
              <div className='flex items-center gap-2'>
                <IconUser className='h-4 w-4' />
                <span>
                  Assigned to: {request.assignedTo.firstName}{' '}
                  {request.assignedTo.lastName}
                </span>
              </div>
            )}
          </div>

          <div className='mt-4 flex gap-2'>
            <Select
              value={request.status}
              onValueChange={(value) => handleStatusUpdate(request.id, value)}
            >
              <SelectTrigger className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='OPEN'>Open</SelectItem>
                <SelectItem value='IN_PROGRESS'>In Progress</SelectItem>
                <SelectItem value='RESOLVED'>Resolved</SelectItem>
                <SelectItem value='CLOSED'>Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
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
            <h1 className='text-3xl font-bold'>Support Requests</h1>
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
                  priority: 'HIGH',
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
                  priority: 'MEDIUM',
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

                  <div>
                    <Label htmlFor='priority'>Priority</Label>
                    <Select
                      value={newRequest.priority}
                      onValueChange={(
                        value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
                      ) => setNewRequest({ ...newRequest, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='LOW'>Low</SelectItem>
                        <SelectItem value='MEDIUM'>Medium</SelectItem>
                        <SelectItem value='HIGH'>High</SelectItem>
                        <SelectItem value='CRITICAL'>Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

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
                  <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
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

              <Select
                value={selectedPriority}
                onValueChange={setSelectedPriority}
              >
                <SelectTrigger className='w-40'>
                  <SelectValue placeholder='All Priority' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>All Priority</SelectItem>
                  <SelectItem value='LOW'>Low</SelectItem>
                  <SelectItem value='MEDIUM'>Medium</SelectItem>
                  <SelectItem value='HIGH'>High</SelectItem>
                  <SelectItem value='CRITICAL'>Critical</SelectItem>
                </SelectContent>
              </Select>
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
              <div className='space-y-4'>
                {filteredRequests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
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
                <div className='space-y-4'>
                  {getRequestsByStatus(status).map((request) => (
                    <RequestCard key={request.id} request={request} />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
