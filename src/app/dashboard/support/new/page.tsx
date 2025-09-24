'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Loader2,
  ArrowLeft,
  FileText,
  Package,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

type Project = {
  id: string;
  title: string;
  projectNumber: string;
  status: string;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  project: {
    title: string;
  };
};

export default function NewSupportRequestPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    relatedTo: '', // 'general', 'project', 'order'
    projectId: '',
    orderId: '',
    priority: 'MEDIUM'
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/projects-orders');
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || []);
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/support/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create support request');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/support');
      }, 2000);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      // Reset project/order selection when changing relatedTo
      ...(field === 'relatedTo' && {
        projectId: '',
        orderId: ''
      })
    }));
  };

  if (loadingData) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <div className='flex items-center justify-center py-8'>
          <Loader2 className='h-8 w-8 animate-spin' />
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className='flex-1 space-y-4 p-8 pt-6'>
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-8'>
            <div className='mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100'>
              <AlertCircle className='h-6 w-6 text-green-600' />
            </div>
            <h3 className='mb-2 text-lg font-semibold'>
              Support Request Created!
            </h3>
            <p className='text-muted-foreground mb-4 text-center'>
              Your support request has been successfully submitted. Our team
              will respond within 24 hours.
            </p>
            <p className='text-muted-foreground mb-4 text-sm'>
              Redirecting to support dashboard...
            </p>
          </CardContent>
        </Card>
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

      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight'>
          New Support Request
        </h2>
      </div>

      <Card className='max-w-2xl'>
        <CardHeader>
          <CardTitle>Create Support Request</CardTitle>
          <CardDescription>
            Fill out the form below to create a new support request. Our team
            will respond within 24 hours.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {error && (
              <Alert variant='destructive'>
                <AlertCircle className='h-4 w-4' />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className='space-y-2'>
              <Label htmlFor='title'>Title *</Label>
              <Input
                id='title'
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder='Brief description of your issue'
                required
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='description'>Description *</Label>
              <Textarea
                id='description'
                value={formData.description}
                onChange={(e) =>
                  handleInputChange('description', e.target.value)
                }
                placeholder='Please provide detailed information about your issue or question'
                rows={4}
                required
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='priority'>Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => handleInputChange('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select priority' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='LOW'>Low</SelectItem>
                  <SelectItem value='MEDIUM'>Medium</SelectItem>
                  <SelectItem value='HIGH'>High</SelectItem>
                  <SelectItem value='URGENT'>Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='relatedTo'>Related To</Label>
              <Select
                value={formData.relatedTo}
                onValueChange={(value) => handleInputChange('relatedTo', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder='What is this request related to?' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='general'>General Question</SelectItem>
                  <SelectItem value='project'>Specific Project</SelectItem>
                  <SelectItem value='order'>Specific Order</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.relatedTo === 'project' && (
              <div className='space-y-2'>
                <Label htmlFor='projectId'>Select Project</Label>
                {projects.length > 0 ? (
                  <Select
                    value={formData.projectId}
                    onValueChange={(value) =>
                      handleInputChange('projectId', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Choose a project' />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          <div className='flex items-center gap-2'>
                            <FileText className='h-4 w-4' />
                            <div>
                              <div className='font-medium'>{project.title}</div>
                              <div className='text-muted-foreground text-sm'>
                                {project.projectNumber} •
                                <Badge variant='outline' className='ml-1'>
                                  {project.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className='text-muted-foreground rounded-md border p-3 text-sm'>
                    No projects found. You need to create a project first.
                  </div>
                )}
              </div>
            )}

            {formData.relatedTo === 'order' && (
              <div className='space-y-2'>
                <Label htmlFor='orderId'>Select Order</Label>
                {orders.length > 0 ? (
                  <Select
                    value={formData.orderId}
                    onValueChange={(value) =>
                      handleInputChange('orderId', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Choose an order' />
                    </SelectTrigger>
                    <SelectContent>
                      {orders.map((order) => (
                        <SelectItem key={order.id} value={order.id}>
                          <div className='flex items-center gap-2'>
                            <Package className='h-4 w-4' />
                            <div>
                              <div className='font-medium'>
                                {order.project.title}
                              </div>
                              <div className='text-muted-foreground text-sm'>
                                {order.orderNumber} •
                                <Badge variant='outline' className='ml-1'>
                                  {order.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className='text-muted-foreground rounded-md border p-3 text-sm'>
                    No orders found. You need to create an order first.
                  </div>
                )}
              </div>
            )}

            <div className='flex gap-4 pt-4'>
              <Button
                type='submit'
                disabled={isLoading || !formData.title || !formData.description}
              >
                {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                Create Support Request
              </Button>
              <Link href='/dashboard/support'>
                <Button type='button' variant='outline'>
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
