// @ts-nocheck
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
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Upload,
  CheckCircle,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Edit,
  ExternalLink,
  Package
} from 'lucide-react';
import { SingleDriveLink } from '@/components/single-drive-link';
import { MultipleDriveLinks } from '@/components/multiple-drive-links';
import { useRouter } from 'next/navigation';
import { useDashboardStore } from '@/features/user-dashboard/store/dashboard-store';
import { FabProPart } from '@/types/dashboard';

import { showToast } from '@/lib/toast';
interface FabProFormData {
  partName: string;
  quantity: string;
  materialType: string;
  customMaterialType: string;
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
  driveLinks: {
    advanced: string[];
    drawing2d: string[];
    engineeringDesign: string[];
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
    customMaterialType: '',
    materialGrade: '',
    requiresQC: '',
    processFlow: '',
    subProcess: '',
    postProcessing: '',
    qcNotes: '',
    agreeToDisclaimer: false
  });

  const [driveLinks, setDriveLinks] = useState<{
    advanced: string[];
    drawing2d: string[];
    engineeringDesign: string[];
  }>({
    advanced: [],
    drawing2d: [],
    engineeringDesign: []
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
  const [multipartDisclaimer, setMultipartDisclaimer] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [showMultipartReview, setShowMultipartReview] = useState(false);
  const [showMultipartAcknowledgment, setShowMultipartAcknowledgment] =
    useState(false);

  const handleInputChange = (field: keyof FabProFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.partName ||
      !formData.quantity ||
      !formData.materialType ||
      !formData.requiresQC ||
      driveLinks.engineeringDesign.length === 0
    ) {
      showToast.warning(
        'Form incomplete',
        'Please fill in all required fields.'
      );
      return;
    }

    // Disclaimer validation
    if (!formData.agreeToDisclaimer) {
      showToast.warning(
        'Disclaimer required',
        'Please agree to the disclaimer before submitting.'
      );
      return;
    }

    // If QC is required, specific fields are mandatory
    if (formData.requiresQC === 'yes') {
      if (!formData.qcNotes || !driveLinks.drawing2d) {
        showToast.warning(
          'QC fields required',
          'When QC verification is "Yes", QC Notes & Remarks and 2D File drive link are required.'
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
      // Send email with form data and drive links
      const { sendFabProFormEmailViaAPI } = await import(
        '@/lib/utils/fab-pro-email-utils'
      );

      // Send email with drive links
      await sendFabProFormEmailViaAPI(formData, driveLinks);
      emailSent = true;
      console.log('Part form email sent successfully');
    } catch (error) {
      console.error('Failed to send Part form email:', error);

      // Check if it's a critical error that should stop submission
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('Unauthorized')) {
        showToast.error('Session expired', 'Please log in again.');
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

    // Prepare form data with drive links
    const formDataWithDriveLinks = {
      ...formData,
      // Include drive links for processing
      driveLinks: {
        engineeringDesign: driveLinks.engineeringDesign,
        drawing2d: driveLinks.drawing2d,
        advanced: driveLinks.advanced
      },
      // Include process steps
      processSteps: processSteps.filter((step: any) => step.step.trim())
    };

    // Submit the form data through the parent component's onSubmit handler
    // This will call submitFabProOrder which saves to database
    await onSubmit(formDataWithDriveLinks);
    router.push('/dashboard/user-dashboard');
  };

  const handleEditForm = (recordId: string) => {
    const recordToEdit = recordedForms.find((record) => record.id === recordId);
    if (recordToEdit) {
      // Populate form with existing data
      setFormData(recordToEdit.formData);
      // Handle backward compatibility for engineeringDesign field
      const convertedDriveLinks = {
        ...recordToEdit.driveLinks,
        engineeringDesign: Array.isArray(
          recordToEdit.driveLinks.engineeringDesign
        )
          ? recordToEdit.driveLinks.engineeringDesign
          : recordToEdit.driveLinks.engineeringDesign
            ? [recordToEdit.driveLinks.engineeringDesign]
            : [],
        advanced: Array.isArray(recordToEdit.driveLinks.advanced)
          ? recordToEdit.driveLinks.advanced
          : recordToEdit.driveLinks.advanced
            ? [recordToEdit.driveLinks.advanced]
            : [],
        drawing2d: Array.isArray(recordToEdit.driveLinks.drawing2d)
          ? recordToEdit.driveLinks.drawing2d
          : recordToEdit.driveLinks.drawing2d
            ? [recordToEdit.driveLinks.drawing2d]
            : []
      };
      setDriveLinks(convertedDriveLinks);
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
      prev.map((record: any) =>
        record.id === editingFormId
          ? {
              ...record,
              formData: { ...formData },
              driveLinks: { ...driveLinks },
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
      customMaterialType: '',
      materialGrade: '',
      requiresQC: '',
      processFlow: '',
      subProcess: '',
      postProcessing: '',
      qcNotes: '',
      agreeToDisclaimer: false
    });
    setDriveLinks({
      advanced: [],
      drawing2d: [],
      engineeringDesign: []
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
  const getMaterialTypeDisplay = (value: string, customValue?: string) => {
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

    if (value === 'other' && customValue) {
      return `Other: ${customValue}`;
    }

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
      <div className='bg-background mx-4 w-full max-w-lg rounded-lg border p-6 shadow-lg'>
        <div className='mb-6 text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30'>
            <CheckCircle className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='text-foreground mb-2 text-xl font-semibold'>
            Application Submitted Successfully!
          </h2>
          <p className='text-muted-foreground text-sm'>
            Thank you for submitting your application. Your submission has been
            received and is now under review.
          </p>
        </div>

        <div className='bg-muted/50 mb-6 space-y-3 rounded-lg p-4'>
          <h3 className='text-foreground font-medium'>What happens next?</h3>
          <ul className='text-muted-foreground space-y-2 text-sm'>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>
                You will receive an email notification with the review status
              </span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>Track your application status in your Dashboard</span>
            </li>
          </ul>
        </div>

        <Button onClick={handleAcknowledgmentClose} className='w-full'>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );

  // Review Component maintaining exact question order
  const ReviewPage = () => (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Header */}
      <div className='mb-6 flex items-center space-x-4'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setCurrentStep('form')}
          aria-label='Back to edit'
          className='h-8 w-8 p-0'
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold'>Review Your Part Submission</h1>
          <p className='text-muted-foreground'>
            Please review your answers before final submission
          </p>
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
                  {formData.materialType === 'other' &&
                  formData.customMaterialType
                    ? `Other: ${formData.customMaterialType}`
                    : getMaterialTypeDisplay(formData.materialType) ||
                      'Not provided'}
                </p>
              </div>
              <div>
                <Label className='text-muted-foreground text-sm font-medium'>
                  Add Engineering Design File Drive Link *
                </Label>
                <div className='mt-1 text-sm'>
                  {driveLinks.engineeringDesign.length > 0 ? (
                    <div className='space-y-2'>
                      {driveLinks.engineeringDesign.map((link, index) => (
                        <div key={index} className='rounded-md border p-3'>
                          <div className='flex items-center justify-between'>
                            <div>
                              <p className='text-sm font-medium'>
                                Engineering Design File {index + 1} *
                              </p>
                              <p className='text-muted-foreground text-sm'>
                                Link provided: {link.substring(0, 50)}
                                {link.length > 50 ? '...' : ''}
                              </p>
                            </div>
                            <Button
                              size='sm'
                              variant='link'
                              className='h-auto p-0 text-blue-600'
                              onClick={() =>
                                window.open(
                                  link,
                                  '_blank',
                                  'noopener,noreferrer'
                                )
                              }
                            >
                              🔗 View shared files
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No drive links provided</p>
                  )}
                </div>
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
                  <div className='bg-muted/50 text-foreground mt-1 rounded-md border p-3 text-sm whitespace-pre-wrap'>
                    {formData.qcNotes || 'Not provided'}
                  </div>
                </div>
                <div>
                  <Label className='text-muted-foreground text-sm font-medium'>
                    Attach 2D File Drive Link *
                  </Label>
                  <div className='mt-1 space-y-1'>
                    {driveLinks.drawing2d.length > 0 ? (
                      driveLinks.drawing2d.map((link, index) => (
                        <Button
                          key={index}
                          variant='outline'
                          size='sm'
                          className='h-auto justify-start p-2 text-left'
                          onClick={() => window.open(link, '_blank')}
                        >
                          <ExternalLink className='mr-2 h-3 w-3 flex-shrink-0' />
                          <span className='truncate text-xs'>
                            2D File {index + 1}:{' '}
                            {link.length > 40
                              ? link.substring(0, 40) + '...'
                              : link}
                          </span>
                        </Button>
                      ))
                    ) : (
                      <p className='text-muted-foreground text-sm'>
                        No drive links provided
                      </p>
                    )}
                  </div>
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
                    Upload Advanced Documentation Drive Link
                  </Label>
                  <div className='mt-1 space-y-1'>
                    {driveLinks.advanced.length > 0 ? (
                      driveLinks.advanced.map((link, index) => (
                        <Button
                          key={index}
                          variant='outline'
                          size='sm'
                          className='h-auto justify-start p-2 text-left'
                          onClick={() => window.open(link, '_blank')}
                        >
                          <ExternalLink className='mr-2 h-3 w-3 flex-shrink-0' />
                          <span className='truncate text-xs'>
                            Advanced Doc {index + 1}:{' '}
                            {link.length > 40
                              ? link.substring(0, 40) + '...'
                              : link}
                          </span>
                        </Button>
                      ))
                    ) : (
                      <p className='text-muted-foreground text-sm'>
                        No drive links provided
                      </p>
                    )}
                  </div>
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
      <div className='flex justify-end space-x-4 pt-6'>
        <Button type='button' variant='outline' onClick={onBack}>
          Cancel
        </Button>
        <Button onClick={handleFinalSubmit} disabled={isSubmitting} size='lg'>
          {isSubmitting ? 'Submitting...' : 'Submit Part Form'}
        </Button>
      </div>
    </div>
  );

  // Multipart Review Page
  const MultipartReviewPage = () => (
    <div className='mx-auto max-w-4xl space-y-6'>
      <div className='mb-6 flex items-center space-x-4'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setShowMultipartReview(false)}
          className='h-8 w-8 p-0'
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold'>Review Multi-Part Order</h1>
          <p className='text-muted-foreground'>
            Please review your {recordedForms.length} parts before final
            submission
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4 text-sm'>
            <div>
              <span className='text-muted-foreground'>Total Parts:</span>
              <p className='text-lg font-semibold'>{recordedForms.length}</p>
            </div>
            <div>
              <span className='text-muted-foreground'>Order Type:</span>
              <p className='font-medium'>Multi-Part Fabrication Order</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {recordedForms.map((record, index) => (
        <Card key={record.id}>
          <CardHeader>
            <CardTitle>
              Part {index + 1}: {record.formData.partName}
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-6'>
            {/* Basic Information */}
            <div>
              <h4 className='text-muted-foreground mb-3 flex items-center gap-2 text-sm font-semibold'>
                <Package className='h-4 w-4' />
                Basic Information
              </h4>
              <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                <div>
                  <Label className='text-muted-foreground font-medium'>
                    Part Name
                  </Label>
                  <p className='font-medium'>{record.formData.partName}</p>
                </div>
                <div>
                  <Label className='text-muted-foreground font-medium'>
                    Quantity
                  </Label>
                  <p>{record.formData.quantity}</p>
                </div>
              </div>
            </div>

            {/* Material Information */}
            <div>
              <h4 className='text-muted-foreground mb-3 text-sm font-semibold'>
                Material Information
              </h4>
              <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                <div>
                  <Label className='text-muted-foreground font-medium'>
                    Material Type
                  </Label>
                  <p>{getMaterialTypeDisplay(record.formData.materialType)}</p>
                </div>
                {record.formData.materialGrade && (
                  <div>
                    <Label className='text-muted-foreground font-medium'>
                      Material Grade
                    </Label>
                    <p>{record.formData.materialGrade}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Process Information */}
            <div>
              <h4 className='text-muted-foreground mb-3 text-sm font-semibold'>
                Process Information
              </h4>
              <div className='space-y-4'>
                {record.formData.processFlow && (
                  <div>
                    <Label className='text-muted-foreground font-medium'>
                      Process Flow
                    </Label>
                    <p className='text-sm'>{record.formData.processFlow}</p>
                  </div>
                )}
                {record.formData.subProcess && (
                  <div>
                    <Label className='text-muted-foreground font-medium'>
                      Sub Process
                    </Label>
                    <p className='text-sm'>{record.formData.subProcess}</p>
                  </div>
                )}
                {record.processSteps &&
                  record.processSteps.some((step) => step.step.trim()) && (
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Process Steps
                      </Label>
                      <div className='mt-2 space-y-2'>
                        {record.processSteps
                          .filter((step: any) => step.step.trim())
                          .map((step, stepIndex) => (
                            <div
                              key={`${record.id}-step-${stepIndex}`}
                              className='flex items-center gap-3'
                            >
                              <Badge
                                variant='outline'
                                className='min-w-fit text-xs'
                              >
                                {stepIndex + 1}
                              </Badge>
                              <span className='text-sm'>{step.step}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                {record.formData.postProcessing && (
                  <div>
                    <Label className='text-muted-foreground font-medium'>
                      Post Processing Requirements
                    </Label>
                    <div className='bg-muted/50 text-foreground mt-1 rounded-md border p-3 text-sm whitespace-pre-wrap'>
                      {record.formData.postProcessing}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quality Control */}
            <div>
              <h4 className='text-muted-foreground mb-3 text-sm font-semibold'>
                Quality Control
              </h4>
              <div className='space-y-4'>
                <div>
                  <Label className='text-muted-foreground font-medium'>
                    QC Verification Required
                  </Label>
                  <Badge
                    variant={
                      record.formData.requiresQC === 'yes'
                        ? 'default'
                        : 'secondary'
                    }
                    className='ml-2'
                  >
                    {record.formData.requiresQC === 'yes' ? 'Yes' : 'No'}
                  </Badge>
                </div>
                {record.formData.qcNotes && (
                  <div>
                    <Label className='text-muted-foreground font-medium'>
                      QC Notes & Remarks
                    </Label>
                    <div className='bg-muted/50 text-foreground mt-1 rounded-md border p-3 text-sm whitespace-pre-wrap'>
                      {record.formData.qcNotes}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Files */}
            <div>
              <h4 className='text-muted-foreground mb-3 text-sm font-semibold'>
                File Attachments
              </h4>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                <div>
                  <Label className='text-muted-foreground text-xs font-medium'>
                    Engineering Design
                  </Label>
                  <div className='mt-1'>
                    {record.driveLinks.engineeringDesign &&
                    record.driveLinks.engineeringDesign.length > 0 ? (
                      <div className='flex items-center gap-1 text-sm text-green-600'>
                        <CheckCircle className='h-4 w-4' />
                        {record.driveLinks.engineeringDesign.length} file(s)
                        uploaded
                      </div>
                    ) : (
                      <div className='text-muted-foreground text-sm'>
                        Not provided
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label className='text-muted-foreground text-xs font-medium'>
                    2D File
                  </Label>
                  <div className='mt-1'>
                    {record.driveLinks.drawing2d &&
                    record.driveLinks.drawing2d.length > 0 ? (
                      <div className='flex items-center gap-1 text-sm text-green-600'>
                        <CheckCircle className='h-4 w-4' />
                        {record.driveLinks.drawing2d.length} file(s) uploaded
                      </div>
                    ) : (
                      <div className='text-muted-foreground text-sm'>
                        Not provided
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label className='text-muted-foreground text-xs font-medium'>
                    Advanced Files
                  </Label>
                  <div className='mt-1'>
                    {record.driveLinks.advanced &&
                    record.driveLinks.advanced.length > 0 ? (
                      <div className='flex items-center gap-1 text-sm text-green-600'>
                        <CheckCircle className='h-4 w-4' />
                        {record.driveLinks.advanced.length} file(s) uploaded
                      </div>
                    ) : (
                      <div className='text-muted-foreground text-sm'>
                        Not provided
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className='flex justify-end space-x-4 pt-6'>
        <Button type='button' variant='outline' onClick={onBack}>
          Cancel
        </Button>
        <Button
          onClick={handleMultipartFinalSubmit}
          disabled={isSubmittingMultipleParts}
          size='lg'
        >
          {isSubmittingMultipleParts
            ? 'Submitting...'
            : 'Submit Multi-Part Order'}
        </Button>
      </div>
    </div>
  );

  // Multipart Acknowledgment Popup
  const MultipartAcknowledgmentPopup = () => (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-background mx-4 w-full max-w-lg rounded-lg border p-6 shadow-lg'>
        <div className='mb-6 text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30'>
            <CheckCircle className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='text-foreground mb-2 text-xl font-semibold'>
            Multi-Part Order Submitted Successfully!
          </h2>
          <p className='text-muted-foreground text-sm'>
            Your order with {recordedForms.length} parts has been received and
            is now under review.
          </p>
        </div>
        <div className='bg-muted/50 mb-6 space-y-3 rounded-lg p-4'>
          <h3 className='text-foreground font-medium'>What happens next?</h3>
          <ul className='text-muted-foreground space-y-2 text-sm'>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>You'll receive a detailed quotation via email</span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>Track your order status in the dashboard</span>
            </li>
          </ul>
        </div>
        <Button onClick={handleMultipartAcknowledgmentClose} className='w-full'>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );

  const handleMultipartFinalSubmit = async () => {
    if (isSubmittingMultipleParts) return;

    setIsSubmittingMultipleParts(true);
    try {
      // Send email for each recorded form
      const { sendFabProFormEmailViaAPI } = await import(
        '@/lib/utils/fab-pro-email-utils'
      );

      for (const record of recordedForms) {
        try {
          await sendFabProFormEmailViaAPI(record.formData, record.driveLinks);
          console.log(
            `FAB & MFG email sent for part: ${record.formData.partName}`
          );
        } catch (emailError) {
          console.error(
            `Failed to send email for part ${record.formData.partName}:`,
            emailError
          );
        }
      }

      // Convert recorded forms to parts
      const parts = recordedForms.map((record: any) => ({
        partName: record.formData.partName,
        quantity: record.formData.quantity,
        materialType: record.formData.materialType,
        customMaterialType: record.formData.customMaterialType,
        materialGrade: record.formData.materialGrade,
        requiresQC: record.formData.requiresQC,
        processFlow: record.formData.processFlow,
        subProcess: record.formData.subProcess,
        postProcessing: record.formData.postProcessing,
        qcNotes: record.formData.qcNotes,
        processSteps: record.processSteps,
        driveLinks: record.driveLinks
      }));

      const orderName =
        parts.length > 1
          ? `Multi-Part Order (${parts.length} parts)`
          : parts[0]?.partName || 'Fabrication Order';

      // Submit to API
      const response = await fetch('/api/orders/multi-part', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderName, parts })
      });

      if (!response.ok) {
        throw new Error('Failed to submit order');
      }

      setShowMultipartAcknowledgment(true);
    } catch (error) {
      console.error('Error submitting order:', error);
      showToast.error('Failed to submit order', 'Please try again later.');
    } finally {
      setIsSubmittingMultipleParts(false);
    }
  };

  const handleMultipartAcknowledgmentClose = () => {
    setShowMultipartAcknowledgment(false);
    setRecordedForms([]);
    setShowTableView(false);
    setShowMultipartReview(false);
    setMultipartDisclaimer(false);
    router.push('/dashboard/user-dashboard');
  };

  return (
    <>
      {showAcknowledgment && <AcknowledgmentPopup />}
      {showMultipartAcknowledgment && <MultipartAcknowledgmentPopup />}
      {showMultipartReview ? (
        <MultipartReviewPage />
      ) : currentStep === 'review' ? (
        <ReviewPage />
      ) : (
        <div className='mx-auto max-w-4xl space-y-6'>
          {/* Header */}
          <div className='mb-6 flex items-center space-x-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={onBack}
              className='flex items-center justify-center p-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <h1 className='text-3xl font-bold'>Part Form</h1>
              <p className='text-muted-foreground'>
                Fabrication & Manufacturing Requirements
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
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
                </div>

                {/* Engineering Design File Drive Link */}
                <MultipleDriveLinks
                  id='engineeringDesignLink'
                  label='Add Engineering Design File Drive Link *'
                  value={driveLinks.engineeringDesign}
                  onChange={(value) => {
                    setDriveLinks((prev) => ({
                      ...prev,
                      engineeringDesign: value
                    }));
                    // Clear validation errors when user adds a link
                    if (value.length > 0 && showValidationErrors) {
                      setShowValidationErrors(false);
                    }
                  }}
                  required
                  showError={showValidationErrors}
                />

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
                    className='placeholder:text-muted-foreground/50 placeholder:italic'
                    required
                  />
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
                  {formData.materialType === 'other' && (
                    <div className='mt-2'>
                      <Input
                        placeholder='Please specify the material type'
                        value={formData.customMaterialType}
                        onChange={(e) =>
                          handleInputChange(
                            'customMaterialType',
                            e.target.value
                          )
                        }
                        className='placeholder:text-muted-foreground/50 placeholder:italic'
                      />
                    </div>
                  )}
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
                        className='placeholder:text-muted-foreground/50 placeholder:italic'
                        rows={4}
                        required
                      />
                    </div>

                    {/* 2D File Drive Link */}
                    <MultipleDriveLinks
                      id='drawing2dLink'
                      label='Attach 2D File Drive Link *'
                      value={driveLinks.drawing2d}
                      onChange={(value) => {
                        setDriveLinks((prev) => ({
                          ...prev,
                          drawing2d: value
                        }));
                        // Clear validation errors when user adds a link
                        if (value.length > 0 && showValidationErrors) {
                          setShowValidationErrors(false);
                        }
                      }}
                      required
                      showError={
                        showValidationErrors && formData.requiresQC === 'yes'
                      }
                    />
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
                        className='placeholder:text-muted-foreground/50 placeholder:italic'
                      />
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
                        className='placeholder:text-muted-foreground/50 placeholder:italic'
                        rows={3}
                      />
                    </div>

                    {/* Advanced Documentation Drive Link */}
                    <MultipleDriveLinks
                      id='advancedLink'
                      label='Upload Advanced Documentation Drive Link'
                      value={driveLinks.advanced}
                      onChange={(value) =>
                        setDriveLinks((prev) => ({ ...prev, advanced: value }))
                      }
                    />

                    {/* Recommended Process Flow Table */}
                    <div className='space-y-2'>
                      <Label>Recommended Process Flow for Fabrication</Label>
                      <div className='overflow-hidden rounded-lg border'>
                        <table className='w-full'>
                          <thead className='bg-muted/50'>
                            <tr>
                              <th className='text-foreground px-4 py-2 text-left text-sm font-medium'>
                                Step
                              </th>
                              <th className='text-foreground px-4 py-2 text-left text-sm font-medium'>
                                Process Description
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {processSteps.map((step, index) => (
                              <tr key={step.id} className='border-t'>
                                <td className='text-foreground px-4 py-2 text-sm font-medium'>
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
                                    className='placeholder:text-muted-foreground/50 border-0 bg-transparent placeholder:italic focus:ring-0'
                                  />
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
                    </div>
                  </>
                )}

                {/* Disclaimer Section - Only show for first form */}
                {!showTableView && (
                  <div className='border-t pt-6'>
                    <h3 className='mb-4 text-lg font-semibold'>Disclaimer</h3>
                    <div className='bg-muted mb-4 rounded-lg p-4'>
                      <p className='text-muted-foreground text-sm leading-relaxed'>
                        The deliverables provided at this stage—research
                        documentation, product requirement definitions, and
                        architectural diagrams—are intended solely to help
                        define and structure your project requirements. These
                        outputs do not represent a finalized product but serve
                        as a foundation to assess feasibility and enable
                        progression to the next stage. By engaging with this
                        process, you acknowledge that the current scope is
                        limited to these preparatory deliverables for product
                        development.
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
                )}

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
                      Submit Part Form
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Plus button outside card */}
            <div className='flex justify-center gap-4'>
              <Button
                type='button'
                variant='destructive'
                size='lg'
                disabled={!showTableView && !formData.agreeToDisclaimer}
                className={
                  editingFormId ? 'h-auto px-4 py-2' : 'h-auto px-4 py-2'
                }
                onClick={() => {
                  // Basic validation
                  if (
                    !formData.partName ||
                    !formData.quantity ||
                    !formData.materialType ||
                    !formData.requiresQC ||
                    driveLinks.engineeringDesign.length === 0
                  ) {
                    showToast.warning(
                      'Form incomplete',
                      'Please fill in all required fields.'
                    );
                    return;
                  }

                  // Disclaimer validation - only for first form (when not in table view)
                  if (!showTableView && !formData.agreeToDisclaimer) {
                    showToast.warning(
                      'Disclaimer required',
                      'Please agree to the disclaimer above before proceeding.'
                    );
                    return;
                  }

                  // If QC is required, specific fields are mandatory
                  if (formData.requiresQC === 'yes') {
                    if (!formData.qcNotes || !driveLinks.drawing2d) {
                      showToast.warning(
                        'QC fields required',
                        'When QC verification is "Yes", QC Notes & Remarks and 2D File drive link are required.'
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
                      driveLinks: { ...driveLinks },
                      processSteps: [...processSteps]
                    };
                    setRecordedForms([...recordedForms, newRecord]);

                    // Reset form - keep agreeToDisclaimer as true for subsequent forms
                    setFormData({
                      partName: '',
                      quantity: '',
                      materialType: '',
                      customMaterialType: '',
                      materialGrade: '',
                      requiresQC: '',
                      processFlow: '',
                      subProcess: '',
                      postProcessing: '',
                      qcNotes: '',
                      agreeToDisclaimer: true // Keep true for subsequent forms since disclaimer is already agreed
                    });
                    setDriveLinks({
                      advanced: [],
                      drawing2d: [],
                      engineeringDesign: []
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
                  'Add New Part'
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
                      customMaterialType: '',
                      materialGrade: '',
                      requiresQC: '',
                      processFlow: '',
                      subProcess: '',
                      postProcessing: '',
                      qcNotes: '',
                      agreeToDisclaimer: true // Keep true when in table view mode
                    });
                    setDriveLinks({
                      advanced: [],
                      drawing2d: [],
                      engineeringDesign: []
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
                  <CardTitle>Recorded Parts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='overflow-x-auto'>
                    <table className='border-border w-full border-collapse border'>
                      <thead>
                        <tr className='bg-muted/50'>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            Part Name
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            Quantity
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            Material Type
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            QC Required
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            Files
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-left font-medium'>
                            Process Steps
                          </th>
                          <th className='border-border text-foreground border px-4 py-2 text-center font-medium'>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recordedForms.map((record: any) => (
                          <tr key={record.id} className='hover:bg-muted/30'>
                            <td className='border-border text-foreground border px-4 py-2'>
                              {record.formData.partName}
                            </td>
                            <td className='border-border text-foreground border px-4 py-2'>
                              {record.formData.quantity}
                            </td>
                            <td className='border-border text-foreground border px-4 py-2'>
                              {getMaterialTypeDisplay(
                                record.formData.materialType
                              )}
                            </td>
                            <td className='border-border text-foreground border px-4 py-2'>
                              {record.formData.requiresQC === 'yes'
                                ? 'Yes'
                                : 'No'}
                            </td>
                            <td className='border-border border px-4 py-2'>
                              <div className='text-foreground space-y-1 text-xs'>
                                {record.driveLinks.engineeringDesign.length >
                                  0 && (
                                  <div className='text-green-600'>
                                    Design:{' '}
                                    {record.driveLinks.engineeringDesign.length}{' '}
                                    ✓
                                  </div>
                                )}
                                {record.driveLinks.advanced &&
                                  record.driveLinks.advanced.length > 0 && (
                                    <div className='text-green-600'>
                                      Advanced: ✓ (
                                      {record.driveLinks.advanced.length})
                                    </div>
                                  )}
                                {record.driveLinks.drawing2d &&
                                  record.driveLinks.drawing2d.length > 0 && (
                                    <div className='text-green-600'>
                                      2D File: ✓ (
                                      {record.driveLinks.drawing2d.length})
                                    </div>
                                  )}
                                {record.driveLinks.engineeringDesign.length ===
                                  0 &&
                                  (!record.driveLinks.advanced ||
                                    record.driveLinks.advanced.length === 0) &&
                                  (!record.driveLinks.drawing2d ||
                                    record.driveLinks.drawing2d.length ===
                                      0) && (
                                    <div className='text-muted-foreground'>
                                      No links
                                    </div>
                                  )}
                              </div>
                            </td>
                            <td className='border-border border px-4 py-2'>
                              <div className='text-foreground space-y-1 text-xs'>
                                {record.processSteps
                                  .filter((step: any) => step.step.trim())
                                  .map((step, index) => (
                                    <div key={step.id}>
                                      Step {index + 1}:{' '}
                                      {step.step.length > 30
                                        ? `${step.step.substring(0, 30)}...`
                                        : step.step}
                                    </div>
                                  ))}
                                {record.processSteps.filter((step: any) =>
                                  step.step.trim()
                                ).length === 0 && (
                                  <div className='text-muted-foreground'>
                                    No process steps
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className='border-border border px-4 py-2 text-center'>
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

                  {/* Multipart Order Disclaimer */}
                  <div className='mt-6 border-t pt-6'>
                    <h3 className='mb-4 text-lg font-semibold'>Disclaimer</h3>
                    <div className='bg-muted mb-4 rounded-lg p-4'>
                      <p className='text-muted-foreground text-sm leading-relaxed'>
                        The deliverables provided at this stage—research
                        documentation, product requirement definitions, and
                        architectural diagrams—are intended solely to help
                        define and structure your project requirements. These
                        outputs do not represent a finalized product but serve
                        as a foundation to assess feasibility and enable
                        progression to the next stage. By engaging with this
                        process, you acknowledge that the current scope is
                        limited to these preparatory deliverables for product
                        development.
                      </p>
                    </div>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center space-x-2'>
                        <Checkbox
                          id='multipart-disclaimer'
                          checked={multipartDisclaimer}
                          onCheckedChange={(checked) =>
                            setMultipartDisclaimer(!!checked)
                          }
                        />
                        <Label
                          htmlFor='multipart-disclaimer'
                          className='text-sm'
                        >
                          I agree to the disclaimer above
                        </Label>
                      </div>
                      <Button
                        onClick={() => {
                          // Validate multipart disclaimer
                          if (!multipartDisclaimer) {
                            showToast.warning(
                              'Disclaimer required',
                              'Please agree to the disclaimer before submitting the multipart order.'
                            );
                            return;
                          }

                          // Go to multipart review page
                          setShowMultipartReview(true);
                        }}
                        variant='default'
                        disabled={!multipartDisclaimer}
                      >
                        Review & Submit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Advance Form */}
            {showAdvanceForm && (
              <Card>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <CardTitle>New Part Form</CardTitle>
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
                  {/* This would be the new Part form - for now showing placeholder */}
                  <div className='rounded-lg border-2 border-dashed border-gray-300 p-8 text-center'>
                    <h3 className='mb-2 text-lg font-medium'>New Part Form</h3>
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
