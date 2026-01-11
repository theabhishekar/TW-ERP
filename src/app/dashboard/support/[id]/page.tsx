// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Loader2,
  ArrowLeft,
  Send,
  User,
  UserCheck,
  FileText,
  Package,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';

type SupportMessage = {
  id: string;
  message: string;
  isFromUser: boolean;
  createdAt: Date;
  sender?: {
    firstName: string;
    lastName: string;
    role: string;
  };
};

type SupportTicket = {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: Date;
  updatedAt: Date;
  projectId?: string;
  orderId?: string;
  project?: {
    id: string;
    title: string;
    projectNumber: string;
  } | null;
  order?: {
    id: string;
    orderNumber: string;
    project: {
      title: string;
    };
  } | null;
  messages: SupportMessage[];
};

function getStatusIcon(status: string) {
  switch (status) {
    case 'OPEN':
      return <AlertCircle className='h-4 w-4 text-red-500' />;
    case 'IN_PROGRESS':
      return <Clock className='h-4 w-4 text-yellow-500' />;
    case 'RESOLVED':
      return <CheckCircle className='h-4 w-4 text-green-500' />;
    case 'CLOSED':
      return <CheckCircle className='h-4 w-4 text-gray-500' />;
    default:
      return <AlertCircle className='h-4 w-4 text-gray-500' />;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'OPEN':
      return 'bg-red-100 text-red-800';
    case 'IN_PROGRESS':
      return 'bg-yellow-100 text-yellow-800';
    case 'RESOLVED':
      return 'bg-green-100 text-green-800';
    case 'CLOSED':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'bg-red-100 text-red-800';
    case 'HIGH':
      return 'bg-orange-100 text-orange-800';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800';
    case 'LOW':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default function SupportTicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  const fetchTicketDetails = async () => {
    try {
      // Mock data for now - replace with actual API call
      const mockTicket: SupportTicket = {
        id: ticketId,
        title: 'Issue with project delivery timeline',
        description:
          'I need clarification on the delivery timeline for my fabrication project.',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-16'),
        projectId: 'proj-001',
        project: {
          id: 'proj-001',
          title: 'Custom Metal Fabrication',
          projectNumber: 'TW-2024-001'
        },
        messages: [
          {
            id: '1',
            message:
              'I need clarification on the delivery timeline for my fabrication project. When can I expect the first prototype?',
            isFromUser: true,
            createdAt: new Date('2024-01-15T10:00:00')
          },
          {
            id: '2',
            message:
              "Thank you for reaching out! I've reviewed your project details. Based on the current specifications, we expect to have the first prototype ready within 2-3 weeks. Our team will keep you updated on the progress.",
            isFromUser: false,
            createdAt: new Date('2024-01-15T14:30:00'),
            sender: {
              firstName: 'Sarah',
              lastName: 'Johnson',
              role: 'INTERNAL_USER'
            }
          },
          {
            id: '3',
            message:
              'That sounds great! Will there be any additional costs for revisions after the prototype review?',
            isFromUser: true,
            createdAt: new Date('2024-01-16T09:15:00')
          }
        ]
      };

      setTicket(mockTicket);
    } catch (error) {
      setError('Failed to load ticket details');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSendingMessage(true);
    try {
      // Mock sending message - replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newMsg: SupportMessage = {
        id: Date.now().toString(),
        message: newMessage,
        isFromUser: true,
        createdAt: new Date()
      };

      setTicket((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, newMsg],
              updatedAt: new Date()
            }
          : null
      );

      setNewMessage('');
    } catch (error) {
      setError('Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <div className='flex items-center justify-center py-8'>
          <Loader2 className='h-8 w-8 animate-spin' />
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <Alert variant='destructive'>
          <AlertCircle className='h-4 w-4' />
          <AlertDescription>{error || 'Ticket not found'}</AlertDescription>
        </Alert>
        <Link href='/dashboard/support'>
          <Button variant='outline'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Support
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className='flex-1 space-y-4 p-8 pt-6'>
      <div className='flex items-center space-x-2'>
        <Link href='/dashboard/support'>
          <Button variant='ghost' size='sm'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Support
          </Button>
        </Link>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Main Content */}
        <div className='space-y-6 lg:col-span-2'>
          {/* Ticket Header */}
          <Card>
            <CardHeader>
              <div className='flex items-start justify-between'>
                <div className='space-y-2'>
                  <CardTitle className='flex items-center gap-2'>
                    {getStatusIcon(ticket.status)}
                    {ticket.title}
                  </CardTitle>
                  <CardDescription>{ticket.description}</CardDescription>
                </div>
                <div className='flex items-center gap-2'>
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {ticket.priority}
                  </Badge>
                  <Badge className={getStatusColor(ticket.status)}>
                    {ticket.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Messages */}
          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
              <CardDescription>
                {ticket.messages.length} message
                {ticket.messages.length !== 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              {ticket.messages.map((message: any) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.isFromUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!message.isFromUser && (
                    <Avatar className='h-8 w-8'>
                      <AvatarFallback>
                        <UserCheck className='h-4 w-4' />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={`flex max-w-[70%] flex-col ${message.isFromUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`rounded-lg px-4 py-2 ${
                        message.isFromUser
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className='text-sm'>{message.message}</p>
                    </div>
                    <div className='mt-1 flex items-center gap-2'>
                      <span className='text-muted-foreground text-xs'>
                        {message.sender
                          ? `${message.sender.firstName} ${message.sender.lastName}`
                          : 'You'}
                      </span>
                      <span className='text-muted-foreground text-xs'>•</span>
                      <span className='text-muted-foreground text-xs'>
                        {format(new Date(message.createdAt), 'MMM d, HH:mm')}
                      </span>
                    </div>
                  </div>

                  {message.isFromUser && (
                    <Avatar className='h-8 w-8'>
                      <AvatarFallback>
                        <User className='h-4 w-4' />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* New Message Form */}
          {ticket.status !== 'CLOSED' && (
            <Card>
              <CardHeader>
                <CardTitle>Send Message</CardTitle>
                <CardDescription>
                  Add a new message to this support ticket
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSendMessage} className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='message'>Your message</Label>
                    <Textarea
                      id='message'
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder='Type your message here...'
                      rows={4}
                      disabled={sendingMessage}
                    />
                  </div>
                  <Button
                    type='submit'
                    disabled={sendingMessage || !newMessage.trim()}
                  >
                    {sendingMessage && (
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    )}
                    <Send className='mr-2 h-4 w-4' />
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          {/* Ticket Info */}
          <Card>
            <CardHeader>
              <CardTitle>Ticket Information</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <Label className='text-sm font-medium'>Ticket ID</Label>
                <p className='text-muted-foreground text-sm'>#{ticket.id}</p>
              </div>

              <div>
                <Label className='text-sm font-medium'>Created</Label>
                <p className='text-muted-foreground text-sm'>
                  {format(ticket.createdAt, 'MMM d, yyyy HH:mm')}
                </p>
              </div>

              <div>
                <Label className='text-sm font-medium'>Last Updated</Label>
                <p className='text-muted-foreground text-sm'>
                  {formatDistanceToNow(ticket.updatedAt, { addSuffix: true })}
                </p>
              </div>

              {ticket.project && (
                <div>
                  <Label className='text-sm font-medium'>Related Project</Label>
                  <div className='mt-1 flex items-center gap-2'>
                    <FileText className='text-muted-foreground h-4 w-4' />
                    <div>
                      <p className='text-sm font-medium'>
                        {ticket.project.title}
                      </p>
                      <p className='text-muted-foreground text-xs'>
                        {ticket.project.projectNumber}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {ticket.order && (
                <div>
                  <Label className='text-sm font-medium'>Related Order</Label>
                  <div className='mt-1 flex items-center gap-2'>
                    <Package className='text-muted-foreground h-4 w-4' />
                    <div>
                      <p className='text-sm font-medium'>
                        {ticket.order.project.title}
                      </p>
                      <p className='text-muted-foreground text-xs'>
                        {ticket.order.orderNumber}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className='space-y-2'>
              <Link href='/dashboard/support/new'>
                <Button variant='outline' className='w-full justify-start'>
                  Create New Ticket
                </Button>
              </Link>
              <Link href='/dashboard/support'>
                <Button variant='outline' className='w-full justify-start'>
                  View All Tickets
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
