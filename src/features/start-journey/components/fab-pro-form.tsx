'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ArrowLeft,
  Upload,
  CheckCircle,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Edit
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDashboardStore } from '@/features/user-dashboard/store/dashboard-store';
import { FabProPart } from '@/types/dashboard';

interface FabProFormData {
  partName: string;
  quantity: string;
  materialType: string;
  materialGrade: string;
  requiresQC: string;
  processFlow: string;
  subProcess: string;
  postProcessing: string;
  qcNotes: string;
  agreeToDisclaimer: boolean;
}

interface ProcessStep {
  id: string;
  step: string;
}

interface RecordedForm {
  id: string;
  formData: FabProFormData;
  selectedFiles: {
    advanced: File | null;
    drawing2d: File | null;
    engineeringDesign: File | null;
  };
  processSteps: ProcessStep[];
}

interface FabProFormProps {
  onBack: () => void;
  onSubmit: (data: FabProFormData) => void;
}

export default function FabProForm({ onBack, onSubmit }: FabProFormProps) {
  const router = useRouter();
  // No longer using local storage for fab-pro orders - using database API via onSubmit
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [showAdvancedRequirements, setShowAdvancedRequirements] =
    useState(false);
  const [formData, setFormData] = useState<FabProFormData>({
    partName: '',
    quantity: '',
    materialType: '',
    materialGrade: '',
    requiresQC: '',
    processFlow: '',
    subProcess: '',
    postProcessing: '',
    qcNotes: '',
    agreeToDisclaimer: false
  });

  const [selectedFiles, setSelectedFiles] = useState<{
    advanced: File | null;
    drawing2d: File | null;
    engineeringDesign: File | null;
  }>({
    advanced: null,
    drawing2d: null,
    engineeringDesign: null
  });

  const [processSteps, setProcessSteps] = useState<ProcessStep[]>([
    { id: '1', step: '' },
    { id: '2', step: '' },
    { id: '3', step: '' },
    { id: '4', step: '' }
  ]);

  const [recordedForms, setRecordedForms] = useState<RecordedForm[]>([]);
  const [showTableView, setShowTableView] = useState(false);
  const [showAdvanceForm, setShowAdvanceForm] = useState(false);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingMultipleParts, setIsSubmittingMultipleParts] =
    useState(false);

  const handleInputChange = (field: keyof FabProFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (
    fileType: 'advanced' | 'drawing2d' | 'engineeringDesign',
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file && file.size <= 10 * 1024 * 1024) {
      // 10MB limit
      setSelectedFiles((prev) => ({
        ...prev,
        [fileType]: file
      }));
    } else {
      alert('File size must be less than 10MB');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.partName ||
      !formData.quantity ||
      !formData.materialType ||
      !formData.requiresQC
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    // Disclaimer validation
    if (!formData.agreeToDisclaimer) {
      alert('Please agree to the disclaimer before submitting.');
      return;
    }

    // If QC is required, specific fields are mandatory
    if (formData.requiresQC === 'yes') {
      if (!formData.qcNotes || !selectedFiles.drawing2d) {
        alert(
          'When QC verification is "Yes", QC Notes & Remarks and 2D File are required.'
        );
        return;
      }
    }

    // Move to review step instead of immediate submission
    setCurrentStep('review');
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    let emailSent = false;

    try {
      // Send email with form data and attachments
      const { sendFabProFormEmailViaAPI } = await import(
        '@/lib/utils/fab-pro-email-utils'
      );

      // Prepare files object with proper typing
      const files: { [key: string]: File | null } = {
        engineeringDesign: selectedFiles.engineeringDesign,
        drawing2d: selectedFiles.drawing2d,
        advanced: selectedFiles.advanced
      };

      // Send email
      await sendFabProFormEmailViaAPI(formData, files);
      emailSent = true;
      console.log('FAB & PRO form email sent successfully');
    } catch (error) {
      console.error('Failed to send FAB & PRO form email:', error);

      // Check if it's a critical error that should stop submission
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('Unauthorized')) {
        alert('Session expired. Please log in again.');
        window.location.href = '/auth/sign-in';
        setIsSubmitting(false);
        return;
      }

      // For other errors, log them but continue with form submission
      console.warn(
        'Email sending failed, but continuing with form submission:',
        errorMessage
      );
    } finally {
      setIsSubmitting(false);
    }

    // Always show acknowledgment - form submission should succeed regardless of email status
    setShowAcknowledgment(true);

    // Show appropriate message based on email status
    if (!emailSent) {
      // Optional: Show a subtle notification that email failed but form was submitted
      setTimeout(() => {
        console.log(
          'Note: Form submitted successfully, but email notification may have failed.'
        );
      }, 1000);
    }
  };

  const handleAcknowledgmentClose = async () => {
    setShowAcknowledgment(false);

    // Prepare form data with file information
    const formDataWithFiles = {
      ...formData,
      // Include file metadata (name, size, type) for display in view
      selectedFiles: {
        engineeringDesign: selectedFiles.engineeringDesign
          ? {
              name: selectedFiles.engineeringDesign.name,
              size: selectedFiles.engineeringDesign.size,
              type: selectedFiles.engineeringDesign.type
            }
          : null,
        drawing2d: selectedFiles.drawing2d
          ? {
              name: selectedFiles.drawing2d.name,
              size: selectedFiles.drawing2d.size,
              type: selectedFiles.drawing2d.type
            }
          : null,
        advanced: selectedFiles.advanced
          ? {
              name: selectedFiles.advanced.name,
              size: selectedFiles.advanced.size,
              type: selectedFiles.advanced.type
            }
          : null
      },
      // Include process steps
      processSteps: processSteps.filter((step) => step.step.trim())
    };

    // Submit the form data through the parent component's onSubmit handler
    // This will call submitFabProOrder which saves to database
    await onSubmit(formDataWithFiles);
    router.push('/dashboard/user-dashboard');
  };

  const handleEditForm = (recordId: string) => {
    const recordToEdit = recordedForms.find((record) => record.id === recordId);
    if (recordToEdit) {
      // Populate form with existing data
      setFormData(recordToEdit.formData);
      setSelectedFiles(recordToEdit.selectedFiles);
      setProcessSteps(recordToEdit.processSteps);
      setEditingFormId(recordId);

      // Hide table view and show form
      setShowTableView(false);

      // Show advanced requirements if QC is required
      if (recordToEdit.formData.requiresQC === 'yes') {
        setShowAdvancedRequirements(true);
      }
    }
  };

  const handleUpdateForm = () => {
    if (!editingFormId) return;

    // Update the specific record
    setRecordedForms((prev) =>
      prev.map((record) =>
        record.id === editingFormId
          ? {
              ...record,
              formData: { ...formData },
              selectedFiles: { ...selectedFiles },
              processSteps: [...processSteps]
            }
          : record
      )
    );

    // Reset form and editing state
    setFormData({
      partName: '',
      quantity: '',
      materialType: '',
      materialGrade: '',
      requiresQC: '',
      processFlow: '',
      subProcess: '',
      postProcessing: '',
      qcNotes: '',
      agreeToDisclaimer: false
    });
    setSelectedFiles({
      advanced: null,
      drawing2d: null,
      engineeringDesign: null
    });
    setProcessSteps([
      { id: '1', step: '' },
      { id: '2', step: '' },
      { id: '3', step: '' },
      { id: '4', step: '' }
    ]);
    setShowAdvancedRequirements(false);
    setEditingFormId(null);

    // Show table view again
    setShowTableView(true);
  };

  // Helper functions for display formatting
  const getMaterialTypeDisplay = (value: string) => {
    const materials = {
      steel: 'Steel',
      aluminum: 'Aluminum',
      plastic: 'Plastic',
      copper: 'Copper',
      brass: 'Brass',
      titanium: 'Titanium',
      'carbon-fiber': 'Carbon Fiber',
      wood: 'Wood',
      ceramic: 'Ceramic',
      composite: 'Composite',
      other: 'Other'
    };
    return materials[value as keyof typeof materials] || value;
  };

  const getProcessFlowDisplay = (value: string) => {
    const processes = {
      'cnc-machining': 'CNC Machining',
      casting: 'Casting',
      'sheet-metal': 'Sheet Metal Forming',
      'injection-molding': 'Injection Molding',
      '3d-printing': 'Additive Manufacturing (3D Printing)',
      forging: 'Forging',
      welding: 'Welding',
      other: 'Other'
    };
    return processes[value as keyof typeof processes] || value;
  };

  const getSubProcessDisplay = (value: string) => {
    const subProcesses = {
      'fdm-abs': 'FDM - ABS',
      'fdm-petg': 'FDM - PETG',
      'fdm-pla': 'FDM - PLA',
      'sla-resin': 'SLA - Resin',
      'sls-nylon': 'SLS - Nylon',
      '3-axis': '3-Axis CNC',
      '4-axis': '4-Axis CNC',
      '5-axis': '5-Axis CNC',
      lathe: 'CNC Lathe',
      'sand-casting': 'Sand Casting',
      'investment-casting': 'Investment Casting',
      'die-casting': 'Die Casting',
      'laser-cutting': 'Laser Cutting',
      punching: 'Punching',
      bending: 'Bending',
      stamping: 'Stamping',
      other: 'Other'
    };
    return subProcesses[value as keyof typeof subProcesses] || value;
  };

  // Acknowledgment Popup Component
  const AcknowledgmentPopup = () => (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='mx-4 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg'>
        <div className='mb-6 text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
            <CheckCircle className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='mb-2 text-xl font-semibold text-gray-900'>
            Application Submitted Successfully!
          </h2>
          <p className='text-sm text-gray-600'>
            Thank you for submitting your application. Your submission has been
            received and is now under review.
          </p>
        </div>

        <div className='mb-6 space-y-3 rounded-lg bg-gray-50 p-4'>
          <h3 className='font-medium text-gray-900'>What happens next?</h3>
          <ul className='space-y-2 text-sm text-gray-600'>
            <li className='flex items-start space-x-2'>
              <span className='mt-1 h-1.5 w-1.5 rounded-full bg-gray-400'></span>
              <span>
                Our team will review your application within 5-7 business days
              </span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='mt-1 h-1.5 w-1.5 rounded-full bg-gray-400'></span>
              <span>
                You will receive an email notification with the review status
              </span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='mt-1 h-1.5 w-1.5 rounded-full bg-gray-400'></span>
              <span>Track your application status in your User Dashboard</span>
            </li>
          </ul>
        </div>

        <Button onClick={handleAcknowledgmentClose} className='w-full'>
          Go to User Dashboard
        </Button>
      </div>
    </div>
  );

  // Review Component maintaining exact question order
  const ReviewPage = () => (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Header */}
      <div className='mb-6'>
        <div className='flex items-center space-x-4'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setCurrentStep('form')}
            className='flex items-center'
            aria-label='Back to edit'
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h1 className='text-3xl font-bold'>
              Review Your FAB & PRO Submission
            </h1>
            <p className='text-muted-foreground'>
              Please review your answers before final submission
            </p>
          </div>
        </div>
      </div>

      <div className='space-y-6'>
        {/* Basic Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Basic Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Part Name *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.partName || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Quantity required (units) *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.quantity || 'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Material Type *
                </Label>
                <p className='mt-1 text-sm'>
                  {getMaterialTypeDisplay(formData.materialType) ||
                    'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Add Engineering Design File
                </Label>
                <p className='mt-1 text-sm'>
                  {selectedFiles.engineeringDesign
                    ? `${selectedFiles.engineeringDesign.name} (${(selectedFiles.engineeringDesign.size / 1024 / 1024).toFixed(2)} MB)`
                    : 'No file uploaded'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Do you require QC verification? *
                </Label>
                <p className='mt-1 text-sm'>
                  {formData.requiresQC === 'yes'
                    ? 'Yes'
                    : formData.requiresQC === 'no'
                      ? 'No'
                      : 'Not provided'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QC Requirements Review (only if QC is required) */}
        {formData.requiresQC === 'yes' && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>QC Requirements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-4'>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    QC Notes & Remarks *
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {formData.qcNotes || 'Not provided'}
                  </p>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Attach 2D File *
                  </Label>
                  <p className='mt-1 text-sm'>
                    {selectedFiles.drawing2d
                      ? `${selectedFiles.drawing2d.name} (${(selectedFiles.drawing2d.size / 1024 / 1024).toFixed(2)} MB)`
                      : 'No file uploaded'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Process & Requirements Review (only if Advanced Requirements were shown) */}
        {showAdvancedRequirements && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Process & Requirements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-4'>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Desired Material Grade / Specification
                  </Label>
                  <p className='mt-1 text-sm'>
                    {formData.materialGrade || 'Not provided'}
                  </p>
                </div>

                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Post Processing Requirements
                  </Label>
                  <p className='mt-1 text-sm whitespace-pre-wrap'>
                    {formData.postProcessing || 'Not provided'}
                  </p>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Upload Advanced Documentation
                  </Label>
                  <p className='mt-1 text-sm'>
                    {selectedFiles.advanced
                      ? `${selectedFiles.advanced.name} (${(selectedFiles.advanced.size / 1024 / 1024).toFixed(2)} MB)`
                      : 'No file uploaded'}
                  </p>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Recommended Process Flow for Fabrication
                  </Label>
                  <div className='mt-1'>
                    {processSteps.some((step) => step.step.trim()) ? (
                      <div className='space-y-1'>
                        {processSteps.map(
                          (step, index) =>
                            step.step.trim() && (
                              <p key={step.id} className='text-sm'>
                                <span className='font-medium'>
                                  Step {index + 1}:
                                </span>{' '}
                                {step.step}
                              </p>
                            )
                        )}
                      </div>
                    ) : (
                      <p className='text-muted-foreground text-sm'>
                        No process steps provided
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Disclaimer Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Disclaimer Agreement</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-sm'>
              <Label className='text-muted-foreground font-medium'>
                Agreement Status
              </Label>
              <p className='mt-1 flex items-center gap-2'>
                {formData.agreeToDisclaimer ? (
                  <>
                    <CheckCircle className='h-4 w-4 text-green-500' />
                    <span className='text-green-600'>Agreed to disclaimer</span>
                  </>
                ) : (
                  <>
                    <span className='h-4 w-4 text-red-500'>✗</span>
                    <span className='text-red-600'>Not agreed</span>
                  </>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Buttons */}
      <div className='flex justify-between pt-6'>
        <Button variant='outline' onClick={onBack}>
          Cancel
        </Button>
        <div className='space-x-4'>
          <Button onClick={handleFinalSubmit} disabled={isSubmitting} size='lg'>
            {isSubmitting ? 'Submitting...' : 'Submit FAB & PRO Form'}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {showAcknowledgment && <AcknowledgmentPopup />}
      {currentStep === 'review' ? (
        <ReviewPage />
      ) : (
        <div className='mx-auto max-w-4xl space-y-6'>
          {/* Header */}
          <div className='mb-6 flex items-center space-x-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={onBack}
              className='flex items-center space-x-2'
            >
              <ArrowLeft className='h-4 w-4' />
              <span>Back</span>
            </Button>
            <div>
              <h1 className='text-3xl font-bold'>FAB & PRO Form</h1>
              <p className='text-muted-foreground'>
                Fabrication & Production Requirements
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>
                  {editingFormId
                    ? 'Edit Part Information'
                    : 'Basic Information'}
                  {editingFormId && (
                    <span className='ml-2 text-sm font-normal text-blue-600'>
                      (Editing Mode)
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Part Name */}
                <div className='space-y-2'>
                  <Label htmlFor='partName'>Part Name *</Label>
                  <Input
                    id='partName'
                    value={formData.partName}
                    onChange={(e) =>
                      handleInputChange('partName', e.target.value)
                    }
                    placeholder='Enter part name'
                    required
                  />
                  <p className='text-muted-foreground text-xs'>
                    This is a required question
                  </p>
                </div>

                {/* Quantity Required */}
                <div className='space-y-2'>
                  <Label htmlFor='quantity'>Quantity required (units) *</Label>
                  <Input
                    id='quantity'
                    type='number'
                    value={formData.quantity}
                    onChange={(e) =>
                      handleInputChange('quantity', e.target.value)
                    }
                    placeholder='Enter quantity in units'
                    required
                  />
                  <p className='text-muted-foreground text-xs'>
                    This is a required question
                  </p>
                </div>

                {/* Material Type */}
                <div className='space-y-2'>
                  <Label htmlFor='materialType'>Material Type *</Label>
                  <Select
                    value={formData.materialType}
                    onValueChange={(value) =>
                      handleInputChange('materialType', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select material type' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='steel'>Steel</SelectItem>
                      <SelectItem value='aluminum'>Aluminum</SelectItem>
                      <SelectItem value='plastic'>Plastic</SelectItem>
                      <SelectItem value='copper'>Copper</SelectItem>
                      <SelectItem value='brass'>Brass</SelectItem>
                      <SelectItem value='titanium'>Titanium</SelectItem>
                      <SelectItem value='carbon-fiber'>Carbon Fiber</SelectItem>
                      <SelectItem value='wood'>Wood</SelectItem>
                      <SelectItem value='ceramic'>Ceramic</SelectItem>
                      <SelectItem value='composite'>Composite</SelectItem>
                      <SelectItem value='other'>Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className='text-muted-foreground text-xs'>
                    This is a required question
                  </p>
                </div>

                {/* Engineering Design File Upload */}
                <div className='space-y-2'>
                  <Label htmlFor='engineeringDesignUpload'>
                    Add Engineering Design File
                  </Label>
                  <div className='flex items-center space-x-2'>
                    <Input
                      id='engineeringDesignUpload'
                      type='file'
                      onChange={(e) => handleFileChange('engineeringDesign', e)}
                      accept='.pdf,.dwg,.dxf,.step,.stp,.iges,.igs,.jpg,.jpeg,.png'
                      className='hidden'
                    />
                    <Button
                      type='button'
                      variant='outline'
                      onClick={() =>
                        document
                          .getElementById('engineeringDesignUpload')
                          ?.click()
                      }
                      className='flex items-center space-x-2'
                    >
                      <Upload className='h-4 w-4' />
                      <span>Upload Design File</span>
                    </Button>
                    {selectedFiles.engineeringDesign && (
                      <span className='text-muted-foreground text-sm'>
                        {selectedFiles.engineeringDesign.name} (
                        {(
                          selectedFiles.engineeringDesign.size /
                          1024 /
                          1024
                        ).toFixed(2)}{' '}
                        MB)
                      </span>
                    )}
                  </div>
                  <p className='text-muted-foreground text-xs'>
                    Optional - Upload engineering design files. Max 10 MB.
                  </p>
                </div>

                {/* QC Verification */}
                <div className='space-y-3'>
                  <Label>Do you require QC verification? *</Label>
                  <RadioGroup
                    value={formData.requiresQC}
                    onValueChange={(value) =>
                      handleInputChange('requiresQC', value)
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='yes' id='qc-yes' />
                      <Label htmlFor='qc-yes'>Yes</Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='no' id='qc-no' />
                      <Label htmlFor='qc-no'>No</Label>
                    </div>
                  </RadioGroup>
                  <p className='text-muted-foreground text-xs'>
                    This is a required question
                  </p>
                </div>

                {/* Required QC Fields (shown when QC is Yes) */}
                {formData.requiresQC === 'yes' && (
                  <>
                    {/* QC Notes */}
                    <div className='space-y-2'>
                      <Label htmlFor='qcNotes'>QC Notes & Remarks *</Label>
                      <Textarea
                        id='qcNotes'
                        value={formData.qcNotes}
                        onChange={(e) =>
                          handleInputChange('qcNotes', e.target.value)
                        }
                        placeholder='tolerances, inspection points, test requirements, critical dimensions, certifications etc.'
                        rows={4}
                        required
                      />
                      <p className='text-muted-foreground text-xs'>
                        This is a required question when QC verification is
                        "Yes"
                      </p>
                    </div>

                    {/* 2D File Upload */}
                    <div className='space-y-2'>
                      <Label htmlFor='drawing2dUpload'>Attach 2D File *</Label>
                      <div className='flex items-center space-x-2'>
                        <Input
                          id='drawing2dUpload'
                          type='file'
                          onChange={(e) => handleFileChange('drawing2d', e)}
                          accept='.pdf,.dwg,.dxf,.jpg,.jpeg,.png'
                          className='hidden'
                          required
                        />
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() =>
                            document.getElementById('drawing2dUpload')?.click()
                          }
                          className='flex items-center space-x-2'
                        >
                          <Upload className='h-4 w-4' />
                          <span>Upload 2D Drawing</span>
                        </Button>
                        {selectedFiles.drawing2d && (
                          <span className='text-muted-foreground text-sm'>
                            {selectedFiles.drawing2d.name} (
                            {(
                              selectedFiles.drawing2d.size /
                              1024 /
                              1024
                            ).toFixed(2)}{' '}
                            MB)
                          </span>
                        )}
                      </div>
                      <p className='text-muted-foreground text-xs'>
                        Required when QC verification is "Yes". Max 10 MB.
                      </p>
                    </div>
                  </>
                )}

                {/* Advance Requirements Button */}
                <div className='space-y-3'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() =>
                      setShowAdvancedRequirements(!showAdvancedRequirements)
                    }
                    className='flex w-full items-center justify-center space-x-2'
                  >
                    {showAdvancedRequirements ? (
                      <ChevronUp className='h-4 w-4' />
                    ) : (
                      <ChevronDown className='h-4 w-4' />
                    )}
                    <span>Advance Requirements</span>
                  </Button>
                </div>

                {/* Advanced Requirements Section */}
                {showAdvancedRequirements && (
                  <>
                    {/* Material Grade / Specification */}
                    <div className='space-y-2'>
                      <Label htmlFor='materialGrade'>
                        Desired Material Grade / Specification
                      </Label>
                      <Input
                        id='materialGrade'
                        value={formData.materialGrade}
                        onChange={(e) =>
                          handleInputChange('materialGrade', e.target.value)
                        }
                        placeholder='e.g. 6061-T6, ABS, 304 Stainless Steel'
                      />
                      <p className='text-muted-foreground text-xs'>
                        Optional - specify if you have specific grade
                        requirements
                      </p>
                    </div>

                    {/* Post Processing */}
                    <div className='space-y-2'>
                      <Label htmlFor='postProcessing'>
                        Post Processing Requirements
                      </Label>
                      <Textarea
                        id='postProcessing'
                        value={formData.postProcessing}
                        onChange={(e) =>
                          handleInputChange('postProcessing', e.target.value)
                        }
                        placeholder='e.g. Heat Treatment, Polishing, Surface Coating, Anodizing, Painting, Deburring, etc.'
                        rows={3}
                      />
                    </div>

                    {/* Advanced Documentation Upload */}
                    <div className='space-y-2'>
                      <Label htmlFor='advancedUpload'>
                        Upload Advanced Documentation
                      </Label>
                      <div className='flex items-center space-x-2'>
                        <Input
                          id='advancedUpload'
                          type='file'
                          onChange={(e) => handleFileChange('advanced', e)}
                          accept='.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.dwg,.step,.stp'
                          className='hidden'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() =>
                            document.getElementById('advancedUpload')?.click()
                          }
                          className='flex items-center space-x-2'
                        >
                          <Upload className='h-4 w-4' />
                          <span>Upload Advanced File</span>
                        </Button>
                        {selectedFiles.advanced && (
                          <span className='text-muted-foreground text-sm'>
                            {selectedFiles.advanced.name} (
                            {(
                              selectedFiles.advanced.size /
                              1024 /
                              1024
                            ).toFixed(2)}{' '}
                            MB)
                          </span>
                        )}
                      </div>
                      <p className='text-muted-foreground text-xs'>
                        Optional - Upload additional documentation. Max 10 MB.
                      </p>
                    </div>

                    {/* Recommended Process Flow Table */}
                    <div className='space-y-2'>
                      <Label>Recommended Process Flow for Fabrication</Label>
                      <div className='overflow-hidden rounded-lg border'>
                        <table className='w-full'>
                          <thead className='bg-gray-50'>
                            <tr>
                              <th className='px-4 py-2 text-left text-sm font-medium'>
                                Step
                              </th>
                              <th className='px-4 py-2 text-left text-sm font-medium'>
                                Process Description
                              </th>
                              <th className='px-4 py-2 text-center text-sm font-medium'>
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {processSteps.map((step, index) => (
                              <tr key={step.id} className='border-t'>
                                <td className='px-4 py-2 text-sm font-medium'>
                                  Step {index + 1}
                                </td>
                                <td className='px-4 py-2'>
                                  <Input
                                    value={step.step}
                                    onChange={(e) => {
                                      const newSteps = [...processSteps];
                                      newSteps[index].step = e.target.value;
                                      setProcessSteps(newSteps);
                                    }}
                                    placeholder={`Enter step ${index + 1} description`}
                                    className='border-0 focus:ring-0'
                                  />
                                </td>
                                <td className='px-4 py-2 text-center'>
                                  {processSteps.length > 4 && (
                                    <Button
                                      type='button'
                                      variant='ghost'
                                      size='sm'
                                      onClick={() => {
                                        setProcessSteps(
                                          processSteps.filter(
                                            (_, i) => i !== index
                                          )
                                        );
                                      }}
                                    >
                                      <Trash2 className='h-4 w-4 text-red-500' />
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          const newStep = {
                            id: (processSteps.length + 1).toString(),
                            step: ''
                          };
                          setProcessSteps([...processSteps, newStep]);
                        }}
                        className='flex items-center space-x-2'
                      >
                        <Plus className='h-4 w-4' />
                        <span>Add Step</span>
                      </Button>
                      <p className='text-muted-foreground text-xs'>
                        Optional - Describe the step-by-step fabrication process
                      </p>
                    </div>
                  </>
                )}

                {/* Disclaimer Section */}
                <div className='border-t pt-6'>
                  <h3 className='mb-4 text-lg font-semibold'>Disclaimer</h3>
                  <div className='bg-muted mb-4 rounded-lg p-4'>
                    <p className='text-muted-foreground text-sm leading-relaxed'>
                      The deliverables provided at this stage—research
                      documentation, product requirement definitions, and
                      architectural diagrams—are intended solely to help define
                      and structure your project requirements. These outputs do
                      not represent a finalized product but serve as a
                      foundation to assess feasibility and enable progression to
                      the next stage. By engaging with this process, you
                      acknowledge that the current scope is limited to these
                      preparatory deliverables for product development.
                    </p>
                  </div>
                  <div className='flex items-center space-x-2'>
                    <Checkbox
                      id='disclaimer'
                      checked={formData.agreeToDisclaimer}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          agreeToDisclaimer: !!checked
                        }))
                      }
                    />
                    <Label htmlFor='disclaimer' className='text-sm'>
                      I agree to the disclaimer above *
                    </Label>
                  </div>
                </div>

                {/* Submit Buttons inside card - hide when table view is shown */}
                {!showTableView && (
                  <div className='flex justify-end space-x-4 border-t pt-6'>
                    <Button type='button' variant='outline' onClick={onBack}>
                      Cancel
                    </Button>
                    <Button
                      type='submit'
                      size='lg'
                      disabled={!formData.agreeToDisclaimer}
                    >
                      Submit FAB & PRO Form
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Plus button outside card */}
            <div className='flex justify-center gap-4'>
              <Button
                type='button'
                variant='outline'
                size='lg'
                className={
                  editingFormId
                    ? 'h-auto px-4 py-2'
                    : 'h-12 w-12 rounded-full p-0'
                }
                onClick={() => {
                  // Basic validation
                  if (
                    !formData.partName ||
                    !formData.quantity ||
                    !formData.materialType ||
                    !formData.requiresQC
                  ) {
                    alert('Please fill in all required fields.');
                    return;
                  }

                  // If QC is required, specific fields are mandatory
                  if (formData.requiresQC === 'yes') {
                    if (!formData.qcNotes || !selectedFiles.drawing2d) {
                      alert(
                        'When QC verification is "Yes", QC Notes & Remarks and 2D File are required.'
                      );
                      return;
                    }
                  }

                  if (editingFormId) {
                    // Update existing record
                    handleUpdateForm();
                  } else {
                    // Record current form data as new record
                    const newRecord: RecordedForm = {
                      id: Date.now().toString(),
                      formData: { ...formData },
                      selectedFiles: { ...selectedFiles },
                      processSteps: [...processSteps]
                    };
                    setRecordedForms([...recordedForms, newRecord]);

                    // Reset form
                    setFormData({
                      partName: '',
                      quantity: '',
                      materialType: '',
                      materialGrade: '',
                      requiresQC: '',
                      processFlow: '',
                      subProcess: '',
                      postProcessing: '',
                      qcNotes: '',
                      agreeToDisclaimer: false
                    });
                    setSelectedFiles({
                      advanced: null,
                      drawing2d: null,
                      engineeringDesign: null
                    });
                    setProcessSteps([
                      { id: '1', step: '' },
                      { id: '2', step: '' },
                      { id: '3', step: '' },
                      { id: '4', step: '' }
                    ]);
                    setShowAdvancedRequirements(false);

                    // Show table view
                    setShowTableView(true);
                  }
                }}
              >
                {editingFormId ? (
                  <>
                    <CheckCircle className='mr-2 h-4 w-4' />
                    Done
                  </>
                ) : (
                  <Plus className='h-6 w-6' />
                )}
              </Button>

              {editingFormId && (
                <Button
                  type='button'
                  variant='ghost'
                  size='lg'
                  className='h-auto px-4 py-2'
                  onClick={() => {
                    // Reset form and editing state
                    setFormData({
                      partName: '',
                      quantity: '',
                      materialType: '',
                      materialGrade: '',
                      requiresQC: '',
                      processFlow: '',
                      subProcess: '',
                      postProcessing: '',
                      qcNotes: '',
                      agreeToDisclaimer: false
                    });
                    setSelectedFiles({
                      advanced: null,
                      drawing2d: null,
                      engineeringDesign: null
                    });
                    setProcessSteps([
                      { id: '1', step: '' },
                      { id: '2', step: '' },
                      { id: '3', step: '' },
                      { id: '4', step: '' }
                    ]);
                    setShowAdvancedRequirements(false);
                    setEditingFormId(null);

                    // Show table view again
                    setShowTableView(true);
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>

            {/* Recorded Forms Table View */}
            {showTableView && recordedForms.length > 0 && (
              <Card>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <CardTitle>Recorded Parts</CardTitle>
                    <Button
                      onClick={async () => {
                        if (isSubmittingMultipleParts) return;

                        setIsSubmittingMultipleParts(true);
                        try {
                          // Send email for each recorded form
                          const { sendFabProFormEmailViaAPI } = await import(
                            '@/lib/utils/fab-pro-email-utils'
                          );

                          for (const record of recordedForms) {
                            try {
                              // Prepare files object for each part
                              const files: { [key: string]: File | null } = {
                                engineeringDesign:
                                  record.selectedFiles.engineeringDesign,
                                drawing2d: record.selectedFiles.drawing2d,
                                advanced: record.selectedFiles.advanced
                              };

                              // Send email for this part
                              await sendFabProFormEmailViaAPI(
                                record.formData,
                                files
                              );
                              console.log(
                                `FAB & PRO email sent for part: ${record.formData.partName}`
                              );
                            } catch (emailError) {
                              console.error(
                                `Failed to send email for part ${record.formData.partName}:`,
                                emailError
                              );
                              // Continue with other parts even if one email fails
                            }
                          }

                          // Convert recorded forms to parts
                          const parts = recordedForms.map((record) => ({
                            partName: record.formData.partName,
                            quantity: record.formData.quantity,
                            materialType: record.formData.materialType,
                            materialGrade: record.formData.materialGrade,
                            requiresQC: record.formData.requiresQC,
                            processFlow: record.formData.processFlow,
                            subProcess: record.formData.subProcess,
                            postProcessing: record.formData.postProcessing,
                            qcNotes: record.formData.qcNotes,
                            processSteps: record.processSteps,
                            files: record.selectedFiles
                          }));

                          // Create a single order with multiple parts
                          const orderName =
                            parts.length > 1
                              ? `Multi-Part Order (${parts.length} parts)`
                              : parts[0]?.partName || 'Fabrication Order';

                          // Submit to API
                          const response = await fetch(
                            '/api/orders/multi-part',
                            {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json'
                              },
                              body: JSON.stringify({
                                orderName,
                                parts
                              })
                            }
                          );

                          if (!response.ok) {
                            throw new Error('Failed to submit order');
                          }

                          const result = await response.json();
                          console.log('Order submitted successfully:', result);

                          alert(
                            `Successfully submitted 1 order with ${recordedForms.length} part${recordedForms.length > 1 ? 's' : ''}`
                          );

                          // Reset after submission
                          setRecordedForms([]);
                          setShowTableView(false);
                          // Navigate to dashboard
                          router.push('/dashboard/user-dashboard');
                        } catch (error) {
                          console.error('Error submitting order:', error);
                          alert('Failed to submit order. Please try again.');
                        } finally {
                          setIsSubmittingMultipleParts(false);
                        }
                      }}
                      variant='default'
                      disabled={isSubmittingMultipleParts}
                    >
                      {isSubmittingMultipleParts ? 'Submitting...' : 'Submit'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='overflow-x-auto'>
                    <table className='w-full border-collapse border border-gray-300'>
                      <thead>
                        <tr className='bg-gray-50'>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            Part Name
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            Quantity
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            Material Type
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            QC Required
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            Files
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-left'>
                            Process Steps
                          </th>
                          <th className='border border-gray-300 px-4 py-2 text-center'>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recordedForms.map((record) => (
                          <tr key={record.id}>
                            <td className='border border-gray-300 px-4 py-2'>
                              {record.formData.partName}
                            </td>
                            <td className='border border-gray-300 px-4 py-2'>
                              {record.formData.quantity}
                            </td>
                            <td className='border border-gray-300 px-4 py-2'>
                              {getMaterialTypeDisplay(
                                record.formData.materialType
                              )}
                            </td>
                            <td className='border border-gray-300 px-4 py-2'>
                              {record.formData.requiresQC === 'yes'
                                ? 'Yes'
                                : 'No'}
                            </td>
                            <td className='border border-gray-300 px-4 py-2'>
                              <div className='space-y-1 text-xs'>
                                {record.selectedFiles.engineeringDesign && (
                                  <div>Design: ✓</div>
                                )}
                                {record.selectedFiles.advanced && (
                                  <div>Advanced: ✓</div>
                                )}
                                {record.selectedFiles.drawing2d && (
                                  <div>2D File: ✓</div>
                                )}
                                {!record.selectedFiles.engineeringDesign &&
                                  !record.selectedFiles.advanced &&
                                  !record.selectedFiles.drawing2d && (
                                    <div className='text-gray-500'>
                                      No files
                                    </div>
                                  )}
                              </div>
                            </td>
                            <td className='border border-gray-300 px-4 py-2'>
                              <div className='space-y-1 text-xs'>
                                {record.processSteps
                                  .filter((step) => step.step.trim())
                                  .map((step, index) => (
                                    <div key={step.id}>
                                      Step {index + 1}:{' '}
                                      {step.step.length > 30
                                        ? `${step.step.substring(0, 30)}...`
                                        : step.step}
                                    </div>
                                  ))}
                                {record.processSteps.filter((step) =>
                                  step.step.trim()
                                ).length === 0 && (
                                  <div className='text-gray-500'>
                                    No process steps
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className='border border-gray-300 px-4 py-2 text-center'>
                              <Button
                                variant='outline'
                                size='sm'
                                onClick={() => handleEditForm(record.id)}
                                className='flex items-center gap-1'
                              >
                                <Edit className='h-4 w-4' />
                                Edit
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Advance Form */}
            {showAdvanceForm && (
              <Card>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <CardTitle>New FAB & PRO Form</CardTitle>
                    <Button
                      onClick={() => setShowAdvanceForm(false)}
                      variant='outline'
                      size='sm'
                    >
                      Close
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className='text-muted-foreground mb-4'>
                    Fill out this advanced form for additional parts or
                    specifications.
                  </p>
                  {/* This would be the new FAB & PRO form - for now showing placeholder */}
                  <div className='rounded-lg border-2 border-dashed border-gray-300 p-8 text-center'>
                    <h3 className='mb-2 text-lg font-medium'>
                      New FAB & PRO Form
                    </h3>
                    <p className='text-muted-foreground'>
                      Advanced form content would go here. This could be the
                      same form structure or an enhanced version with additional
                      fields.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </form>
        </div>
      )}
    </>
  );
}
