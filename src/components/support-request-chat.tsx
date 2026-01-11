// @ts-nocheck
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  IconSend,
  IconMessageCircle,
  IconUser,
  IconCrown,
  IconShield,
  IconBriefcase
} from '@tabler/icons-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface Comment {
  id: string;
  message: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
  };
}

interface SupportRequestChatProps {
  supportRequestId: string;
  currentUserId?: string;
}

const roleConfig = {
  ADMIN: {
    color: 'bg-red-500 text-white',
    icon: IconCrown,
    label: 'Admin',
    badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
  },
  MANAGER: {
    color: 'bg-blue-500 text-white',
    icon: IconBriefcase,
    label: 'Manager',
    badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
  },
  INTERNAL_USER: {
    color: 'bg-green-500 text-white',
    icon: IconShield,
    label: 'Internal',
    badgeColor:
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
  },
  CLIENT: {
    color: 'bg-gray-500 text-white',
    icon: IconUser,
    label: 'Client',
    badgeColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
  }
};

export function SupportRequestChat({
  supportRequestId,
  currentUserId
}: SupportRequestChatProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchComments();
  }, [supportRequestId]);

  useEffect(() => {
    // Scroll to bottom when new comments are added
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/admin/support-requests/${supportRequestId}/comments`
      );

      if (response.ok) {
        const data = await response.json();
        setComments(data.comments);
      } else {
        toast.error('Failed to fetch comments');
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Error loading comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const response = await fetch(
        `/api/admin/support-requests/${supportRequestId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ message: newMessage.trim() })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setComments((prev) => [...prev, data.comment]);
        setNewMessage('');
        toast.success('Message sent');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Error sending message');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const formatTimestamp = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconMessageCircle className='h-5 w-5' />
            Team Discussion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-center py-8'>
            <div className='text-center'>
              <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
              <p className='text-muted-foreground'>Loading conversation...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='flex h-[600px] flex-col'>
      <CardHeader className='pb-3'>
        <CardTitle className='flex items-center gap-2'>
          <IconMessageCircle className='h-5 w-5' />
          Team Discussion
          <Badge variant='outline' className='ml-auto'>
            {comments.length} {comments.length === 1 ? 'message' : 'messages'}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className='flex flex-1 flex-col p-0'>
        {/* Messages Area */}
        <ScrollArea className='flex-1 px-6' ref={scrollAreaRef}>
          <div className='space-y-4 pb-4'>
            {comments.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-8 text-center'>
                <IconMessageCircle className='text-muted-foreground mb-4 h-12 w-12' />
                <h3 className='mb-2 text-lg font-medium'>No messages yet</h3>
                <p className='text-muted-foreground text-sm'>
                  Start the conversation by sending the first message.
                </p>
              </div>
            ) : (
              comments.map((comment, index) => {
                const config = roleConfig[comment.author.role];
                const RoleIcon = config.icon;
                const isCurrentUser = comment.author.id === currentUserId;

                return (
                  <div
                    key={comment.id}
                    className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className='flex-shrink-0'>
                      <Avatar className='h-8 w-8'>
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${comment.author.firstName} ${comment.author.lastName}`}
                        />
                        <AvatarFallback className={config.color}>
                          {getInitials(
                            comment.author.firstName,
                            comment.author.lastName
                          )}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    {/* Message Content */}
                    <div
                      className={`min-w-0 flex-1 ${isCurrentUser ? 'text-right' : ''}`}
                    >
                      {/* Header */}
                      <div
                        className={`mb-1 flex items-center gap-2 ${isCurrentUser ? 'flex-row-reverse' : ''}`}
                      >
                        <span className='text-sm font-medium'>
                          {comment.author.firstName} {comment.author.lastName}
                        </span>
                        <Badge
                          variant='outline'
                          className={`text-xs ${config.badgeColor}`}
                        >
                          <RoleIcon className='mr-1 h-3 w-3' />
                          {config.label}
                        </Badge>
                        <span className='text-muted-foreground text-xs'>
                          {formatTimestamp(comment.createdAt)}
                        </span>
                      </div>

                      {/* Message */}
                      <div
                        className={`inline-block max-w-[80%] rounded-lg px-3 py-2 ${
                          isCurrentUser
                            ? 'bg-primary text-primary-foreground ml-auto'
                            : 'bg-muted'
                        }`}
                      >
                        <p className='text-sm break-words whitespace-pre-wrap'>
                          {comment.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className='border-t p-4'>
          <div className='flex gap-2'>
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder='Type your message here... (Press Enter to send, Shift+Enter for new line)'
              className='min-h-[80px] flex-1 resize-none'
              disabled={sending}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || sending}
              size='sm'
              className='h-[80px] self-end px-3'
            >
              <IconSend className='h-4 w-4' />
            </Button>
          </div>
          <p className='text-muted-foreground mt-2 text-xs'>
            This conversation is visible to Admin, Manager, and Internal User
            roles
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
