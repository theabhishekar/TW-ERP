// @ts-nocheck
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Search,
  User,
  FileText,
  Package,
  Plus,
  ArrowLeft,
  History,
  Eye,
  Calendar,
  Users,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useInternalFormIntegration } from '../utils/internal-form-integration';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

// Import existing form components
import IdeationForm from '@/features/start-journey/components/ideation-form';
import POCForm from '@/features/start-journey/components/poc-form';
import ValidationForm from '@/features/start-journey/components/validation-form';
import ProductionReadyForm from '@/features/start-journey/components/production-ready-form';
import FabProForm from '@/features/start-journey/components/fab-pro-form';
import AssemblyForm from '@/features/start-journey/components/assembly-form-with-popup';

// Import form view components
import IdeationFormView from '@/features/user-dashboard/components/form-views/ideation-form-view';
import POCFormView from '@/features/user-dashboard/components/form-views/poc-form-view';
import ValidationFormView from '@/features/user-dashboard/components/form-views/validation-form-view';
import ProductionReadyFormView from '@/features/user-dashboard/components/form-views/production-ready-form-view';
import FabProOrderView from '@/features/user-dashboard/components/form-views/fab-pro-order-view';
import AssemblyFormView from '@/features/user-dashboard/components/form-views/assembly-form-view';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

interface FormType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

interface Submission {
  id: string;
  type: 'PROJECT' | 'ORDER';
  number: string;
  title: string;
  serviceType: string;
  status: string;
  clientUser: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  formData: any;
  projectInfo?: {
    id: string;
    projectNumber: string;
    title: string;
  };
}

const formTypes: FormType[] = [
  {
    id: 'ideation',
    name: 'PD - Ideation',
    description: 'Create an ideation project',
    icon: <Package className='h-6 w-6' />
  },
  {
    id: 'poc',
    name: 'PD - Proof of Concept',
    description: 'Create a POC project',
    icon: <Package className='h-6 w-6' />
  },
  {
    id: 'validation',
    name: 'PD - Validation',
    description: 'Create a validation project',
    icon: <Package className='h-6 w-6' />
  },
  {
    id: 'production-ready',
    name: 'PD - Production Ready',
    description: 'Create a production ready project',
    icon: <Package className='h-6 w-6' />
  },
  {
    id: 'fab-pro',
    name: 'Fabrication & Manufacturing (FAB & MFG)',
    description: 'Create fabrication and manufacturing orders',
    icon: <FileText className='h-6 w-6' />
  },
  {
    id: 'assembly',
    name: 'Assembly',
    description: 'Create assembly orders',
    icon: <Settings className='h-6 w-6' />
  }
];

export default function ClientFormsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedFormType, setSelectedFormType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUserSelectionOpen, setIsUserSelectionOpen] = useState(false);

  // Submissions state
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsSearchTerm, setSubmissionsSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('create');

  // View submission state
  const [viewSubmission, setViewSubmission] = useState<Submission | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const {
    submitPDProjectForUser,
    submitFabProOrderForUser,
    submitAssemblyOrderForUser
  } = useInternalFormIntegration();

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = users.filter(
        (user) =>
          user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  // Fetch submissions when switching to submissions tab
  useEffect(() => {
    if (activeTab === 'submissions') {
      fetchSubmissions();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/internal/users');
      if (response.ok) {
        const data = await response.json();
        const clientUsers = data.users.filter(
          (user: User) => user.role === 'CLIENT'
        );
        setUsers(clientUsers);
        setFilteredUsers(clientUsers);
      } else {
        toast.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Error fetching users');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    setSubmissionsLoading(true);
    try {
      const response = await fetch('/api/internal/my-submissions');
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data.submissions);
      } else {
        toast.error('Failed to fetch submissions');
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Error fetching submissions');
    } finally {
      setSubmissionsLoading(false);
    }
  };

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    setIsUserSelectionOpen(false);
  };

  const handleFormTypeSelect = (formType: string) => {
    setSelectedFormType(formType);
  };

  const handleBackToUserSelection = () => {
    setSelectedUser(null);
    setSelectedFormType(null);
  };

  const handleBackToFormSelection = () => {
    setSelectedFormType(null);
  };

  // Filter submissions based on search term
  const filteredSubmissions = submissions.filter(
    (submission) =>
      submission.title
        .toLowerCase()
        .includes(submissionsSearchTerm.toLowerCase()) ||
      submission.number
        .toLowerCase()
        .includes(submissionsSearchTerm.toLowerCase()) ||
      `${submission.clientUser.firstName} ${submission.clientUser.lastName}`
        .toLowerCase()
        .includes(submissionsSearchTerm.toLowerCase()) ||
      submission.clientUser.email
        .toLowerCase()
        .includes(submissionsSearchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RFQ_SUBMITTED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'QUOTE_SUBMITTED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'PAYMENT_PENDING':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'FABRICATION':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'COMPLETE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getServiceTypeDisplay = (serviceType: string) => {
    switch (serviceType) {
      case 'PRODUCT_DEVELOPMENT':
        return 'Product Development';
      case 'FABRICATION_PROTOTYPING':
        return 'Fabrication & Prototyping';
      default:
        return serviceType;
    }
  };

  const handleViewSubmission = (submission: Submission) => {
    setViewSubmission(submission);
    setIsViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setViewSubmission(null);
    setIsViewDialogOpen(false);
  };

  const getSubmissionFormType = (submission: Submission) => {
    // Determine form type based on service type and form data structure
    if (submission.serviceType === 'FABRICATION_PROTOTYPING') {
      // Check if it's an assembly form based on form data structure
      const formData = submission.formData;
      if (formData?.items && Array.isArray(formData.items)) {
        return 'assembly';
      }
      return 'fab-pro';
    }

    // For Product Development, check form data to determine specific type
    if (submission.serviceType === 'PRODUCT_DEVELOPMENT') {
      const formData = submission.formData;

      // Check for specific fields that identify the form type
      if (formData?.valueProposition && formData?.threeFunctions) {
        return 'ideation';
      } else if (formData?.prototypingObjectives) {
        return 'poc';
      } else if (formData?.validationObjectives) {
        return 'validation';
      } else if (formData?.productionReadiness) {
        return 'production-ready';
      }

      // Default to ideation if unclear
      return 'ideation';
    }

    return 'ideation'; // fallback
  };

  const renderSubmissionView = () => {
    if (!viewSubmission) return null;

    const formType = getSubmissionFormType(viewSubmission);
    const formData = viewSubmission.formData;

    // Add internal submission attribution data
    const enhancedFormData = {
      ...formData,
      submittedByInternal: true,
      submittedByInternalUserId: viewSubmission.id, // using submission id as placeholder
      submittedByInternalUserName: 'Internal User', // could be fetched from user context
      submittedAt: viewSubmission.createdAt
    };

    switch (formType) {
      case 'ideation':
        return <IdeationFormView formData={enhancedFormData} />;
      case 'poc':
        return <POCFormView formData={enhancedFormData} />;
      case 'validation':
        return <ValidationFormView formData={enhancedFormData} />;
      case 'production-ready':
        return <ProductionReadyFormView formData={enhancedFormData} />;
      case 'fab-pro':
        // For FAB & MFG orders, we need to format the data according to FabProOrderView expectations
        const orderData = {
          orderId: viewSubmission.number,
          orderName: viewSubmission.title,
          customerName: `${viewSubmission.clientUser.firstName} ${viewSubmission.clientUser.lastName}`,
          startDate: viewSubmission.createdAt,
          dueDate: formData?.dueDate || '',
          status: viewSubmission.status,
          ...formData,
          submittedByInternal: true,
          submittedByInternalUserId: viewSubmission.id,
          submittedByInternalUserName: 'Internal User',
          submittedAt: viewSubmission.createdAt
        };
        return <FabProOrderView orderData={orderData} />;
      case 'assembly':
        // For Assembly orders, format the data according to AssemblyFormView expectations
        const assemblyOrderData = {
          orderId: viewSubmission.number,
          orderName: viewSubmission.title,
          customerName: `${viewSubmission.clientUser.firstName} ${viewSubmission.clientUser.lastName}`,
          startDate: viewSubmission.createdAt,
          dueDate: formData?.dueDate || '',
          status: viewSubmission.status,
          ...formData,
          submittedByInternal: true,
          submittedByInternalUserId: viewSubmission.id,
          submittedByInternalUserName: 'Internal User',
          submittedAt: viewSubmission.createdAt
        };
        return <AssemblyFormView orderData={assemblyOrderData} />;
      default:
        return <div>Unknown form type</div>;
    }
  };

  // Render form selection
  if (selectedUser && !selectedFormType) {
    return (
      <div className='container mx-auto px-4 py-10'>
        <div className='mb-8'>
          <Button
            variant='ghost'
            onClick={handleBackToUserSelection}
            className='mb-4'
          >
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to User Selection
          </Button>

          <div className='mb-6 flex items-center gap-4'>
            <Avatar className='h-12 w-12'>
              <AvatarFallback>
                {selectedUser.firstName[0]}
                {selectedUser.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className='text-3xl font-bold'>
                Fill Form for {selectedUser.firstName} {selectedUser.lastName}
              </h1>
              <p className='text-muted-foreground'>{selectedUser.email}</p>
            </div>
          </div>
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          {formTypes.map((formType: any) => (
            <Card
              key={formType.id}
              className='cursor-pointer transition-shadow hover:shadow-md'
              onClick={() => handleFormTypeSelect(formType.id)}
            >
              <CardHeader>
                <div className='flex items-center gap-4'>
                  <div className='bg-primary/10 rounded-lg p-3'>
                    {formType.icon}
                  </div>
                  <div>
                    <CardTitle>{formType.name}</CardTitle>
                    <CardDescription>{formType.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button className='w-full'>
                  <Plus className='mr-2 h-4 w-4' />
                  Create {formType.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Render selected form
  if (selectedUser && selectedFormType) {
    return (
      <div className='container mx-auto px-4 py-10'>
        <div className='mb-8'>
          <Button
            variant='ghost'
            onClick={handleBackToFormSelection}
            className='mb-4'
          >
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Form Selection
          </Button>

          <div className='mb-6 flex items-center gap-4'>
            <Avatar className='h-12 w-12'>
              <AvatarFallback>
                {selectedUser.firstName[0]}
                {selectedUser.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className='text-3xl font-bold'>
                {formTypes.find((f) => f.id === selectedFormType)?.name} for{' '}
                {selectedUser.firstName} {selectedUser.lastName}
              </h1>
              <p className='text-muted-foreground'>{selectedUser.email}</p>
            </div>
          </div>
        </div>

        {/* Render the appropriate form */}
        <div className='mx-auto max-w-4xl'>
          {selectedFormType === 'ideation' && (
            <IdeationForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitPDProjectForUser(data, selectedUser.id);
                  toast.success(
                    `Ideation form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error('Error submitting ideation form:', error);
                  toast.error('Failed to submit ideation form');
                }
              }}
            />
          )}
          {selectedFormType === 'poc' && (
            <POCForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitPDProjectForUser(data, selectedUser.id);
                  toast.success(
                    `POC form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error('Error submitting POC form:', error);
                  toast.error('Failed to submit POC form');
                }
              }}
            />
          )}
          {selectedFormType === 'validation' && (
            <ValidationForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitPDProjectForUser(data, selectedUser.id);
                  toast.success(
                    `Validation form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error('Error submitting validation form:', error);
                  toast.error('Failed to submit validation form');
                }
              }}
            />
          )}
          {selectedFormType === 'production-ready' && (
            <ProductionReadyForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitPDProjectForUser(data, selectedUser.id);
                  toast.success(
                    `Production Ready form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error(
                    'Error submitting production ready form:',
                    error
                  );
                  toast.error('Failed to submit production ready form');
                }
              }}
            />
          )}
          {selectedFormType === 'fab-pro' && (
            <FabProForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitFabProOrderForUser(data, selectedUser.id);
                  toast.success(
                    `FAB & MFG form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error('Error submitting FAB & MFG form:', error);
                  toast.error('Failed to submit FAB & MFG form');
                }
              }}
            />
          )}
          {selectedFormType === 'assembly' && (
            <AssemblyForm
              onBack={handleBackToFormSelection}
              onSubmit={async (data) => {
                try {
                  await submitAssemblyOrderForUser(data, selectedUser.id);
                  toast.success(
                    `Assembly form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                  );
                  handleBackToUserSelection();
                } catch (error) {
                  console.error('Error submitting Assembly form:', error);
                  toast.error('Failed to submit Assembly form');
                }
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // Render main tabs interface
  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mb-8'>
        <h1 className='mb-2 text-3xl font-bold'>Client Forms Management</h1>
        <p className='text-muted-foreground'>
          Fill out forms for clients and manage your submissions
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
        <TabsList className='grid w-full grid-cols-2'>
          <TabsTrigger value='create' className='flex items-center gap-2'>
            <Plus className='h-4 w-4' />
            Create New Form
          </TabsTrigger>
          <TabsTrigger value='submissions' className='flex items-center gap-2'>
            <History className='h-4 w-4' />
            My Submissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value='create' className='mt-6'>
          {selectedUser && selectedFormType ? (
            // Render selected form (existing code)
            <div>
              <Button
                variant='ghost'
                onClick={handleBackToFormSelection}
                className='mb-4'
              >
                <ArrowLeft className='mr-2 h-4 w-4' />
                Back to Form Selection
              </Button>

              <div className='mb-6 flex items-center gap-4'>
                <Avatar className='h-12 w-12'>
                  <AvatarFallback>
                    {selectedUser.firstName[0]}
                    {selectedUser.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className='text-3xl font-bold'>
                    {formTypes.find((f) => f.id === selectedFormType)?.name} for{' '}
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h1>
                  <p className='text-muted-foreground'>{selectedUser.email}</p>
                </div>
              </div>

              {/* Render the appropriate form */}
              <div className='mx-auto max-w-4xl'>
                {selectedFormType === 'ideation' && (
                  <IdeationForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitPDProjectForUser(data, selectedUser.id);
                        toast.success(
                          `Ideation form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error('Error submitting ideation form:', error);
                        toast.error('Failed to submit ideation form');
                      }
                    }}
                  />
                )}
                {selectedFormType === 'poc' && (
                  <POCForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitPDProjectForUser(data, selectedUser.id);
                        toast.success(
                          `POC form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error('Error submitting POC form:', error);
                        toast.error('Failed to submit POC form');
                      }
                    }}
                  />
                )}
                {selectedFormType === 'validation' && (
                  <ValidationForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitPDProjectForUser(data, selectedUser.id);
                        toast.success(
                          `Validation form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error(
                          'Error submitting validation form:',
                          error
                        );
                        toast.error('Failed to submit validation form');
                      }
                    }}
                  />
                )}
                {selectedFormType === 'production-ready' && (
                  <ProductionReadyForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitPDProjectForUser(data, selectedUser.id);
                        toast.success(
                          `Production Ready form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error(
                          'Error submitting production ready form:',
                          error
                        );
                        toast.error('Failed to submit production ready form');
                      }
                    }}
                  />
                )}
                {selectedFormType === 'fab-pro' && (
                  <FabProForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitFabProOrderForUser(data, selectedUser.id);
                        toast.success(
                          `FAB & MFG form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error(
                          'Error submitting FAB & MFG form:',
                          error
                        );
                        toast.error('Failed to submit FAB & MFG form');
                      }
                    }}
                  />
                )}
                {selectedFormType === 'assembly' && (
                  <AssemblyForm
                    onBack={handleBackToFormSelection}
                    onSubmit={async (data) => {
                      try {
                        await submitAssemblyOrderForUser(data, selectedUser.id);
                        toast.success(
                          `Assembly form submitted successfully for ${selectedUser.firstName} ${selectedUser.lastName}!`
                        );
                        handleBackToUserSelection();
                      } catch (error) {
                        console.error('Error submitting Assembly form:', error);
                        toast.error('Failed to submit Assembly form');
                      }
                    }}
                  />
                )}
              </div>
            </div>
          ) : selectedUser && !selectedFormType ? (
            // Form type selection (existing code)
            <div>
              <Button
                variant='ghost'
                onClick={handleBackToUserSelection}
                className='mb-4'
              >
                <ArrowLeft className='mr-2 h-4 w-4' />
                Back to User Selection
              </Button>

              <div className='mb-6 flex items-center gap-4'>
                <Avatar className='h-12 w-12'>
                  <AvatarFallback>
                    {selectedUser.firstName[0]}
                    {selectedUser.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className='text-3xl font-bold'>
                    Fill Form for {selectedUser.firstName}{' '}
                    {selectedUser.lastName}
                  </h1>
                  <p className='text-muted-foreground'>{selectedUser.email}</p>
                </div>
              </div>

              <div className='grid gap-6 md:grid-cols-2'>
                {formTypes.map((formType: any) => (
                  <Card
                    key={formType.id}
                    className='cursor-pointer transition-shadow hover:shadow-md'
                    onClick={() => handleFormTypeSelect(formType.id)}
                  >
                    <CardHeader>
                      <div className='flex items-center gap-4'>
                        <div className='bg-primary/10 rounded-lg p-3'>
                          {formType.icon}
                        </div>
                        <div>
                          <CardTitle>{formType.name}</CardTitle>
                          <CardDescription>
                            {formType.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Button className='w-full'>
                        <Plus className='mr-2 h-4 w-4' />
                        Create {formType.name}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            // User selection
            <div>
              {/* Search */}
              <div className='mb-6'>
                <div className='relative'>
                  <Search className='text-muted-foreground absolute top-3 left-3 h-4 w-4' />
                  <Input
                    placeholder='Search clients by name or email...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='pl-10'
                  />
                </div>
              </div>

              {/* Users List */}
              {loading ? (
                <div className='flex items-center justify-center py-8'>
                  <div className='text-center'>
                    <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
                    <p className='text-muted-foreground'>Loading clients...</p>
                  </div>
                </div>
              ) : (
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
                  {filteredUsers.map((user: any) => (
                    <Card
                      key={user.id}
                      className='cursor-pointer transition-shadow hover:shadow-md'
                      onClick={() => handleUserSelect(user)}
                    >
                      <CardContent className='p-6'>
                        <div className='flex items-center gap-4'>
                          <Avatar className='h-12 w-12'>
                            <AvatarFallback>
                              {user.firstName[0]}
                              {user.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className='flex-1'>
                            <h3 className='font-semibold'>
                              {user.firstName} {user.lastName}
                            </h3>
                            <p className='text-muted-foreground text-sm'>
                              {user.email}
                            </p>
                            <div className='mt-2'>
                              <Badge variant='secondary'>{user.role}</Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {filteredUsers.length === 0 && !loading && (
                <div className='py-8 text-center'>
                  <User className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
                  <h3 className='mb-2 text-lg font-semibold'>
                    No clients found
                  </h3>
                  <p className='text-muted-foreground'>
                    {searchTerm
                      ? 'Try a different search term'
                      : 'No client users available'}
                  </p>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value='submissions' className='mt-6'>
          {/* Submissions History */}
          <div>
            <div className='mb-6'>
              <div className='mb-4 flex items-center justify-between'>
                <div>
                  <h2 className='text-2xl font-bold'>My Submissions</h2>
                  <p className='text-muted-foreground'>
                    Forms you've submitted on behalf of clients
                  </p>
                </div>
                <Button onClick={fetchSubmissions} variant='outline' size='sm'>
                  <History className='mr-2 h-4 w-4' />
                  Refresh
                </Button>
              </div>

              {/* Search for submissions */}
              <div className='relative'>
                <Search className='text-muted-foreground absolute top-3 left-3 h-4 w-4' />
                <Input
                  placeholder='Search submissions by title, number, or client...'
                  value={submissionsSearchTerm}
                  onChange={(e) => setSubmissionsSearchTerm(e.target.value)}
                  className='pl-10'
                />
              </div>
            </div>

            {/* Submissions List */}
            {submissionsLoading ? (
              <div className='flex items-center justify-center py-8'>
                <div className='text-center'>
                  <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
                  <p className='text-muted-foreground'>
                    Loading submissions...
                  </p>
                </div>
              </div>
            ) : (
              <div className='space-y-4'>
                {filteredSubmissions.map((submission: any) => (
                  <Card
                    key={`${submission.type}-${submission.id}`}
                    className='transition-shadow hover:shadow-md'
                  >
                    <CardContent className='p-6'>
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='mb-2 flex items-center gap-3'>
                            <Badge variant='outline' className='font-mono'>
                              {submission.number}
                            </Badge>
                            <Badge
                              className={getStatusColor(submission.status)}
                            >
                              {submission.status.replace('_', ' ')}
                            </Badge>
                            <Badge variant='secondary'>
                              {getServiceTypeDisplay(submission.serviceType)}
                            </Badge>
                          </div>

                          <h3 className='mb-2 text-lg font-semibold'>
                            {submission.title}
                          </h3>

                          <div className='text-muted-foreground mb-3 flex items-center gap-4 text-sm'>
                            <div className='flex items-center gap-1'>
                              <Users className='h-4 w-4' />
                              <span>
                                {submission.clientUser.firstName}{' '}
                                {submission.clientUser.lastName}
                              </span>
                            </div>
                            <div className='flex items-center gap-1'>
                              <Calendar className='h-4 w-4' />
                              <span>
                                {format(
                                  new Date(submission.createdAt),
                                  'MMM dd, yyyy'
                                )}
                              </span>
                            </div>
                          </div>

                          <p className='text-muted-foreground text-sm'>
                            {submission.clientUser.email}
                          </p>
                        </div>

                        <div className='flex flex-col gap-2'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => handleViewSubmission(submission)}
                          >
                            <Eye className='mr-2 h-4 w-4' />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredSubmissions.length === 0 && !submissionsLoading && (
                  <div className='py-8 text-center'>
                    <FileText className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
                    <h3 className='mb-2 text-lg font-semibold'>
                      No submissions found
                    </h3>
                    <p className='text-muted-foreground'>
                      {submissionsSearchTerm
                        ? 'Try a different search term or clear the search'
                        : "You haven't submitted any forms for clients yet"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* View Submission Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className='max-h-[90vh] max-w-6xl overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>
              {viewSubmission && (
                <>Submission Details - {viewSubmission.number}</>
              )}
            </DialogTitle>
            <DialogDescription>
              {viewSubmission && (
                <>
                  Form submitted for {viewSubmission.clientUser.firstName}{' '}
                  {viewSubmission.clientUser.lastName}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className='mt-4'>{renderSubmissionView()}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
