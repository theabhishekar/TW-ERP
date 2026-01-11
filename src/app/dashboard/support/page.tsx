// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';
import {
  Plus,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// Types for support ticket
type SupportTicket = {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  updatedAt: string;
  category: string;
  comments?: string | null;
  requestedBy?: {
    clientId: string | null;
    firstName: string;
    lastName: string;
    email: string;
  };
  assignedTo?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
};

function getStatusIcon(status: string) {
  switch (status) {
    case 'OPEN':
      return <AlertCircle className='h-4 w-4' />;
    case 'IN_PROGRESS':
      return <Clock className='h-4 w-4' />;
    case 'RESOLVED':
    case 'CLOSED':
      return <CheckCircle className='h-4 w-4' />;
    default:
      return <AlertCircle className='h-4 w-4' />;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'OPEN':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'IN_PROGRESS':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'RESOLVED':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'CLOSED':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'LOW':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'HIGH':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'URGENT':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

function extractProjectOrderId(
  title: string,
  description: string
): string | null {
  // Look for project/order IDs in title and description
  const combined = `${title} ${description}`;

  // Look for various ID patterns
  const patterns = [
    /TW\/\d{2}-\d{2}\/[A-Z]+\/#\d+/g, // TW/25-26/PD/#0001 or TW/25-26/FP/#0001
    /TW\/[A-Z]+\/\d+\/\d+/g, // TW/FP/25/2441
    /TW\/[A-Z]+\/\d+/g, // TW/PD/123
    /[A-Z]+\/\d{4}\/\d+/g // PD/2025/001
  ];

  for (const pattern of patterns) {
    const match = combined.match(pattern);
    if (match) {
      return match[0];
    }
  }

  return null;
}

function formatCardTitle(ticket: SupportTicket): string {
  const clientId = ticket.requestedBy?.clientId || 'N/A';
  const projectOrderId = extractProjectOrderId(
    ticket.title,
    ticket.description
  );

  if (projectOrderId) {
    return `${clientId} | ${projectOrderId}`;
  }

  return `${clientId} | General Request`;
}

export default function SupportPage() {
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSupportTickets();
  }, []);

  const fetchSupportTickets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/support');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch support tickets');
      }

      setSupportTickets(data.supportRequests || []);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load support tickets'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <div className='flex items-center justify-center py-8'>
          <Loader2 className='h-8 w-8 animate-spin' />
          <span className='ml-2'>Loading support tickets...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <Alert variant='destructive'>
          <AlertCircle className='h-4 w-4' />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchSupportTickets} variant='outline'>
          Try Again
        </Button>
      </div>
    );
  }

  const openTickets = supportTickets.filter((ticket: any) =>
    ['OPEN', 'IN_PROGRESS'].includes(ticket.status)
  );
  const closedTickets = supportTickets.filter((ticket: any) =>
    ['RESOLVED', 'CLOSED'].includes(ticket.status)
  );

  return (
    <div className='flex-1 space-y-4 p-8 pt-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-3xl font-bold tracking-tight'>Support</h2>
          <p className='text-muted-foreground'>
            Manage your support requests and get help when you need it.
          </p>
        </div>
        <Link href='/dashboard/support/new'>
          <Button>
            <Plus className='mr-2 h-4 w-4' />
            New Request
          </Button>
        </Link>
      </div>

      <Tabs defaultValue='open' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='open'>
            Open Tickets ({openTickets.length})
          </TabsTrigger>
          <TabsTrigger value='closed'>
            Closed Tickets ({closedTickets.length})
          </TabsTrigger>
          <TabsTrigger value='all'>
            All Tickets ({supportTickets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value='open' className='space-y-4'>
          {openTickets.length > 0 ? (
            <div className='grid gap-4'>
              {openTickets.map((ticket: any) => (
                <Card
                  key={ticket.id}
                  className='transition-shadow hover:shadow-md'
                >
                  <CardHeader className='pb-3'>
                    <div className='flex items-start justify-between'>
                      <div className='min-w-0 flex-1 space-y-1'>
                        <CardTitle className='text-lg break-words'>
                          {formatCardTitle(ticket)}
                        </CardTitle>
                        <CardDescription className='line-clamp-1 text-sm font-medium break-words'>
                          {ticket.title}
                        </CardDescription>
                        <CardDescription className='line-clamp-3 overflow-hidden break-all whitespace-pre-wrap'>
                          {ticket.description}
                        </CardDescription>
                      </div>
                      <div className='flex gap-2'>
                        <Badge
                          variant='outline'
                          className={getStatusColor(ticket.status)}
                        >
                          {getStatusIcon(ticket.status)}
                          <span className='ml-1'>
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-2'>
                      <div className='flex items-center justify-between'>
                        <span className='text-muted-foreground text-sm'>
                          Created{' '}
                          {formatDistanceToNow(new Date(ticket.createdAt), {
                            addSuffix: true
                          })}
                        </span>
                        <div className='flex items-center gap-2'>
                          <MessageSquare className='text-muted-foreground h-4 w-4' />
                          <span className='text-muted-foreground text-sm'>
                            {ticket.category}
                          </span>
                        </div>
                      </div>
                      {/* View Details removed - inline details page removed for client users */}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-8'>
                <MessageSquare className='text-muted-foreground mb-4 h-12 w-12' />
                <h3 className='mb-2 text-lg font-medium'>No open tickets</h3>
                <p className='text-muted-foreground mb-4 text-center'>
                  You don't have any open support tickets. Need help with
                  something?
                </p>
                <Link href='/dashboard/support/new'>
                  <Button>
                    <Plus className='mr-2 h-4 w-4' />
                    Create Support Request
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='closed' className='space-y-4'>
          {closedTickets.length > 0 ? (
            <div className='grid gap-4'>
              {closedTickets.map((ticket: any) => (
                <Card
                  key={ticket.id}
                  className='transition-shadow hover:shadow-md'
                >
                  <CardHeader className='pb-3'>
                    <div className='flex items-start justify-between'>
                      <div className='min-w-0 flex-1 space-y-1'>
                        <CardTitle className='text-lg break-words'>
                          {formatCardTitle(ticket)}
                        </CardTitle>
                        <CardDescription className='line-clamp-1 text-sm font-medium break-words'>
                          {ticket.title}
                        </CardDescription>
                        <CardDescription className='line-clamp-3 overflow-hidden break-all whitespace-pre-wrap'>
                          {ticket.description}
                        </CardDescription>
                      </div>
                      <div className='flex gap-2'>
                        <Badge
                          variant='outline'
                          className={getStatusColor(ticket.status)}
                        >
                          {getStatusIcon(ticket.status)}
                          <span className='ml-1'>
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-2'>
                      <div className='flex items-center justify-between'>
                        <span className='text-muted-foreground text-sm'>
                          Created{' '}
                          {formatDistanceToNow(new Date(ticket.createdAt), {
                            addSuffix: true
                          })}
                        </span>
                        <div className='flex items-center gap-2'>
                          <MessageSquare className='text-muted-foreground h-4 w-4' />
                          <span className='text-muted-foreground text-sm'>
                            {ticket.category}
                          </span>
                        </div>
                      </div>
                      {/* Show resolution comments for resolved/closed tickets */}
                      {ticket.comments && (
                        <div className='mt-3 rounded-md border border-green-200 bg-green-50 p-3'>
                          <div className='flex items-start gap-2'>
                            <CheckCircle className='mt-0.5 h-4 w-4 flex-shrink-0 text-green-600' />
                            <div>
                              <p className='text-sm font-medium text-green-800'>
                                Resolution Comments:
                              </p>
                              <p className='mt-1 text-sm text-green-700'>
                                {ticket.comments}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-8'>
                <CheckCircle className='text-muted-foreground mb-4 h-12 w-12' />
                <h3 className='mb-2 text-lg font-medium'>No closed tickets</h3>
                <p className='text-muted-foreground text-center'>
                  You don't have any closed support tickets yet.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='all' className='space-y-4'>
          {supportTickets.length > 0 ? (
            <div className='grid gap-4'>
              {supportTickets.map((ticket: any) => (
                <Card
                  key={ticket.id}
                  className='transition-shadow hover:shadow-md'
                >
                  <CardHeader className='pb-3'>
                    <div className='flex items-start justify-between'>
                      <div className='min-w-0 flex-1 space-y-1'>
                        <CardTitle className='text-lg break-words'>
                          {formatCardTitle(ticket)}
                        </CardTitle>
                        <CardDescription className='line-clamp-1 text-sm font-medium break-words'>
                          {ticket.title}
                        </CardDescription>
                        <CardDescription className='line-clamp-3 overflow-hidden break-all whitespace-pre-wrap'>
                          {ticket.description}
                        </CardDescription>
                      </div>
                      <div className='flex gap-2'>
                        <Badge
                          variant='outline'
                          className={getStatusColor(ticket.status)}
                        >
                          {getStatusIcon(ticket.status)}
                          <span className='ml-1'>
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-2'>
                      <div className='flex items-center justify-between'>
                        <span className='text-muted-foreground text-sm'>
                          Created{' '}
                          {formatDistanceToNow(new Date(ticket.createdAt), {
                            addSuffix: true
                          })}
                        </span>
                        <div className='flex items-center gap-2'>
                          <MessageSquare className='text-muted-foreground h-4 w-4' />
                          <span className='text-muted-foreground text-sm'>
                            {ticket.category}
                          </span>
                        </div>
                      </div>
                      {/* View Details removed - inline details page removed for client users */}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-8'>
                <MessageSquare className='text-muted-foreground mb-4 h-12 w-12' />
                <h3 className='mb-2 text-lg font-medium'>No support tickets</h3>
                <p className='text-muted-foreground mb-4 text-center'>
                  You haven't created any support tickets yet. Need help with
                  something?
                </p>
                <Link href='/dashboard/support/new'>
                  <Button>
                    <Plus className='mr-2 h-4 w-4' />
                    Create Support Request
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
