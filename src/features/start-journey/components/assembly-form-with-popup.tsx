'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle,
  Settings,
  Download,
  Upload,
  FileText,
  Edit,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

interface AssemblyItem {
  id: string;
  itemNo: string;
  categorySubAssembly: string;
  partName: string;
  partDescription: string;
  type: 'Manufactured' | 'Bought Out';
  processVendor: string;
  modelNumber: string;
  qty: string;
  unitsForQty: string;
  packagingRequirements?: string;
  specialCertifications?: string;
}

interface AssemblyFormData {
  items: AssemblyItem[];
  disclaimerAgreed: boolean;
}

interface AssemblyFormProps {
  onBack: () => void;
  onSubmit: (data: AssemblyFormData) => void;
}

// Part Details Modal Component
interface PartDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: AssemblyItem;
  itemIndex: number;
  onUpdate: (id: string, field: keyof AssemblyItem, value: string) => void;
}

function PartDetailsModal({
  isOpen,
  onClose,
  item,
  itemIndex,
  onUpdate
}: PartDetailsModalProps) {
  const handleUpdate = (field: keyof AssemblyItem, value: string) => {
    onUpdate(item.id, field, value);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
        <DialogHeader>
          <div className='flex items-center justify-between'>
            <div>
              <DialogTitle className='text-xl font-semibold'>
                Assembly Components - Part Details & Advanced
              </DialogTitle>
              <p className='text-muted-foreground mt-1 text-sm'>
                Item #{itemIndex + 1}: {item.partName || 'Untitled Item'}
              </p>
            </div>
            <Button
              variant='ghost'
              size='sm'
              onClick={onClose}
              className='h-8 w-8 p-0'
            >
              <X className='h-4 w-4' />
            </Button>
          </div>
        </DialogHeader>

        <div className='space-y-6 py-4'>
          {/* Basic Part Info Summary */}
          <div className='bg-muted/50 rounded-lg p-4'>
            <h3 className='mb-3 font-medium'>Basic Information Summary</h3>
            <div className='grid grid-cols-2 gap-4 text-sm'>
              <div>
                <span className='text-muted-foreground'>Item No:</span>
                <p className='font-medium'>{item.itemNo || 'Not set'}</p>
              </div>
              <div>
                <span className='text-muted-foreground'>Part Name:</span>
                <p className='font-medium'>{item.partName || 'Not set'}</p>
              </div>
              <div className='col-span-2'>
                <span className='text-muted-foreground'>Category:</span>
                <p className='font-medium'>
                  {item.categorySubAssembly || 'Not set'}
                </p>
              </div>
            </div>
          </div>

          {/* Part Details Form */}
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              {/* Type */}
              <div className='space-y-2'>
                <Label htmlFor='type'>Type *</Label>
                <Select
                  value={item.type}
                  onValueChange={(value: 'Manufactured' | 'Bought Out') =>
                    handleUpdate('type', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Manufactured'>
                      <Badge
                        variant='secondary'
                        className='bg-green-100 text-green-800'
                      >
                        Manufactured
                      </Badge>
                    </SelectItem>
                    <SelectItem value='Bought Out'>
                      <Badge
                        variant='secondary'
                        className='bg-blue-100 text-blue-800'
                      >
                        Bought Out
                      </Badge>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Process/Vendor */}
              <div className='space-y-2'>
                <Label htmlFor='processVendor'>Process / Vendor *</Label>
                <Input
                  id='processVendor'
                  value={item.processVendor}
                  onChange={(e) =>
                    handleUpdate('processVendor', e.target.value)
                  }
                  placeholder='CNC Milling'
                  required
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              {/* Model Number */}
              <div className='space-y-2'>
                <Label htmlFor='modelNumber'>Model Number for Reference</Label>
                <Input
                  id='modelNumber'
                  value={item.modelNumber}
                  onChange={(e) => handleUpdate('modelNumber', e.target.value)}
                  placeholder='Model No.'
                />
              </div>

              {/* Quantity */}
              <div className='space-y-2'>
                <Label htmlFor='qty'>Quantity *</Label>
                <Input
                  id='qty'
                  value={item.qty}
                  onChange={(e) => handleUpdate('qty', e.target.value)}
                  placeholder='1'
                  type='number'
                  required
                />
              </div>
            </div>

            {/* Units */}
            <div className='space-y-2'>
              <Label htmlFor='unitsForQty'>Units for QTY *</Label>
              <Select
                value={item.unitsForQty}
                onValueChange={(value) => handleUpdate('unitsForQty', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select units' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='pcs'>Pcs</SelectItem>
                  <SelectItem value='kg'>Kg</SelectItem>
                  <SelectItem value='m'>Meters</SelectItem>
                  <SelectItem value='liters'>Liters</SelectItem>
                  <SelectItem value='sets'>Sets</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Advanced Settings */}
            <div className='border-t pt-6'>
              <h3 className='mb-4 font-medium'>Advanced Settings</h3>

              <div className='space-y-4'>
                {/* Packaging Requirements */}
                <div className='space-y-2'>
                  <Label htmlFor='packagingRequirements'>
                    Packaging Requirements (Optional)
                  </Label>
                  <Textarea
                    id='packagingRequirements'
                    value={item.packagingRequirements || ''}
                    onChange={(e) =>
                      handleUpdate('packagingRequirements', e.target.value)
                    }
                    placeholder='Standard, Custom protective packaging, Labeling etc.'
                    rows={3}
                  />
                </div>

                {/* Special Certifications */}
                <div className='space-y-2'>
                  <Label htmlFor='specialCertifications'>
                    Special Certifications / Standards (Optional)
                  </Label>
                  <Textarea
                    id='specialCertifications'
                    value={item.specialCertifications || ''}
                    onChange={(e) =>
                      handleUpdate('specialCertifications', e.target.value)
                    }
                    placeholder='ISO, RoHS, UL, etc'
                    rows={3}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className='flex justify-end gap-3 border-t pt-4'>
          <Button variant='outline' onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onClose}>Save & Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AssemblyFormWithPopup({
  onBack,
  onSubmit
}: AssemblyFormProps) {
  const router = useRouter();
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<{
    itemId: string;
    index: number;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<AssemblyFormData>({
    items: [
      {
        id: '1',
        itemNo: '',
        categorySubAssembly: '',
        partName: '',
        partDescription: '',
        type: 'Manufactured',
        processVendor: '',
        modelNumber: '',
        qty: '',
        unitsForQty: '',
        packagingRequirements: '',
        specialCertifications: ''
      }
    ],
    disclaimerAgreed: false
  });

  const addNewRow = () => {
    const newItem: AssemblyItem = {
      id: Date.now().toString(),
      itemNo: '',
      categorySubAssembly: '',
      partName: '',
      partDescription: '',
      type: 'Manufactured',
      processVendor: '',
      modelNumber: '',
      qty: '',
      unitsForQty: '',
      packagingRequirements: '',
      specialCertifications: ''
    };

    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const removeRow = (id: string) => {
    if (formData.items.length <= 1) return; // Keep at least one row

    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id)
    }));
  };

  const updateItem = (id: string, field: keyof AssemblyItem, value: string) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const openPartDetails = (item: AssemblyItem, index: number) => {
    setSelectedItemForDetails({ itemId: item.id, index });
  };

  const closePartDetails = () => {
    setSelectedItemForDetails(null);
  };

  const handleSubmit = () => {
    // Validate that all required fields are filled
    const hasEmptyFields = formData.items.some(
      (item) =>
        !item.itemNo ||
        !item.partName ||
        !item.processVendor ||
        !item.qty ||
        !item.unitsForQty
    );

    if (hasEmptyFields) {
      alert(
        'Please fill in all required fields (Item No., Part Name, Process/Vendor, Qty, Units)'
      );
      return;
    }

    if (!formData.disclaimerAgreed) {
      alert('Please agree to the disclaimer before submitting.');
      return;
    }

    setCurrentStep('review');
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    let emailSent = false;

    try {
      // Send email with form data and attachments
      const { sendAssemblyFormEmailViaAPI } = await import(
        '@/lib/utils/assembly-email-utils'
      );

      // Send email (Assembly forms don't have file uploads currently)
      await sendAssemblyFormEmailViaAPI(formData);
      emailSent = true;
      console.log('Assembly form email sent successfully');

      setCurrentStep('form');
      setShowAcknowledgment(true);
    } catch (error) {
      console.error('Failed to send Assembly form email:', error);

      // Check if it's a critical error that should stop submission
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('Unauthorized')) {
        alert('Session expired. Please log in again.');
        window.location.href = '/auth/sign-in';
        setIsSubmitting(false);
        return;
      }

      // Optional: Show a subtle notification that email failed but form was submitted
      alert(
        'Note: Form submitted successfully, but email notification may have failed.'
      );

      setCurrentStep('form');
      setShowAcknowledgment(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinalSubmit = () => {
    setShowAcknowledgment(false);
    onSubmit(formData);
    router.push('/dashboard/user-dashboard');
  };

  const downloadExcelTemplate = () => {
    const headers = [
      'Item No.',
      'Category / Sub-Assembly',
      'Part Name',
      'Part Description / Specifications',
      'Type',
      'Process / Vendor',
      'Model Number',
      'Qty',
      'Units for QTY',
      'Packaging Requirements',
      'Special Certifications'
    ];

    // Only create header row - no sample data
    const worksheetData = [headers];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths
    worksheet['!cols'] = [
      { wch: 12 }, // Item No.
      { wch: 20 }, // Category
      { wch: 25 }, // Part Name
      { wch: 30 }, // Description
      { wch: 15 }, // Type
      { wch: 20 }, // Process/Vendor
      { wch: 18 }, // Model Number
      { wch: 8 }, // Qty
      { wch: 12 }, // Units
      { wch: 25 }, // Packaging
      { wch: 25 } // Certifications
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Assembly BOM');

    XLSX.writeFile(
      workbook,
      `Assembly_BOM_Template_${new Date().toISOString().split('T')[0]}.xlsx`
    );
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          header: 1
        }) as string[][];

        // Skip header row and convert to AssemblyItem format
        const importedItems = jsonData
          .slice(1)
          .filter((row) =>
            row.some((cell) => cell && cell.toString().trim() !== '')
          )
          .map((row, index) => ({
            id: (Date.now() + index).toString(),
            itemNo: row[0]?.toString() || '',
            categorySubAssembly: row[1]?.toString() || '',
            partName: row[2]?.toString() || '',
            partDescription: row[3]?.toString() || '',
            type:
              row[4]?.toString() === 'Manufactured' ||
              row[4]?.toString() === 'Bought Out'
                ? (row[4]?.toString() as 'Manufactured' | 'Bought Out')
                : 'Manufactured',
            processVendor: row[5]?.toString() || '',
            modelNumber: row[6]?.toString() || '',
            qty: row[7]?.toString() || '',
            unitsForQty: row[8]?.toString() || '',
            packagingRequirements: row[9]?.toString() || '',
            specialCertifications: row[10]?.toString() || ''
          }));

        if (importedItems.length > 0) {
          setFormData((prev) => ({ ...prev, items: importedItems }));
          setShowUploadModal(false);
          alert(`Successfully imported ${importedItems.length} items!`);
        } else {
          alert('No valid data found in the uploaded file.');
        }
      } catch (error) {
        console.error('Error parsing file:', error);
        alert(
          'Error reading the file. Please ensure it is a valid Excel file.'
        );
      }
    };

    reader.readAsArrayBuffer(file);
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
            Assembly BOM Submitted Successfully!
          </h2>
          <p className='text-muted-foreground text-sm'>
            Thank you for submitting your Assembly BOM. Your submission has been
            received and is now under review.
          </p>
        </div>

        <div className='bg-muted/50 mb-6 space-y-3 rounded-lg p-4'>
          <h3 className='text-foreground font-medium'>What happens next?</h3>
          <ul className='text-muted-foreground space-y-2 text-sm'>
            <li className='flex items-start space-x-2'>
              <span className='bg-muted-foreground mt-1 h-1.5 w-1.5 rounded-full'></span>
              <span>
                Our team will review your BOM within 2-3 business days
              </span>
            </li>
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

        <Button onClick={handleFinalSubmit} className='w-full'>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );

  // Review Page Component - Complete ordered review
  const ReviewPage = () => (
    <div className='space-y-6'>
      <div className='flex items-center space-x-4'>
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
          <h1 className='text-2xl font-bold'>Review Assembly BOM</h1>
          <p className='text-muted-foreground'>
            Please review your assembly components before final submission
          </p>
        </div>
      </div>

      {/* Assembly Summary */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center space-x-2'>
            <CheckCircle className='h-5 w-5 text-green-500' />
            <span>Assembly Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4 text-sm'>
            <div>
              <span className='text-muted-foreground'>Total Components:</span>
              <p className='text-lg font-semibold'>{formData.items.length}</p>
            </div>
            <div>
              <span className='text-muted-foreground'>Disclaimer Status:</span>
              <p className='flex items-center gap-2 font-medium'>
                {formData.disclaimerAgreed ? (
                  <>
                    <CheckCircle className='h-4 w-4 text-green-500' />
                    <span className='text-green-600'>Agreed</span>
                  </>
                ) : (
                  <>
                    <span className='h-4 w-4 text-red-500'>✗</span>
                    <span className='text-red-600'>Not agreed</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Component Review */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center space-x-2'>
            <CheckCircle className='h-5 w-5 text-green-500' />
            <span>Assembly Components Detail</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-6'>
            {formData.items.map((item, index) => (
              <div key={item.id} className='space-y-4 rounded-lg border p-6'>
                <div className='flex items-center justify-between border-b pb-3'>
                  <h3 className='text-lg font-semibold'>
                    Component #{index + 1}
                  </h3>
                  <Badge
                    variant='outline'
                    className={
                      item.type === 'Manufactured'
                        ? 'border-green-200 bg-green-100 text-green-800'
                        : 'border-blue-200 bg-blue-100 text-blue-800'
                    }
                  >
                    {item.type}
                  </Badge>
                </div>

                {/* Basic Information Section */}
                <div>
                  <h4 className='mb-3 font-medium'>Basic Information</h4>
                  <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Item No.
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.itemNo || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Category / Sub-Assembly
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.categorySubAssembly || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Part Name
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.partName || 'Not specified'}
                      </p>
                    </div>
                    <div className='md:col-span-1'>
                      <Label className='text-muted-foreground font-medium'>
                        Part Description / Specifications
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.partDescription || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Manufacturing & Process Details */}
                <div>
                  <h4 className='mb-3 font-medium'>
                    Manufacturing & Process Details
                  </h4>
                  <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Type
                      </Label>
                      <p className='mt-1 font-medium'>{item.type}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Process / Vendor
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.processVendor || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Model Number for Reference
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.modelNumber || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quantity Information */}
                <div>
                  <h4 className='mb-3 font-medium'>Quantity Information</h4>
                  <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Quantity
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.qty || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Units for QTY
                      </Label>
                      <p className='mt-1 font-medium'>
                        {item.unitsForQty || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Advanced Requirements (Optional) */}
                {(item.packagingRequirements || item.specialCertifications) && (
                  <div>
                    <h4 className='mb-3 font-medium'>Advanced Requirements</h4>
                    <div className='space-y-3 text-sm'>
                      {item.packagingRequirements && (
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Packaging Requirements
                          </Label>
                          <p className='bg-muted/50 mt-1 rounded-md border p-3 font-medium'>
                            {item.packagingRequirements}
                          </p>
                        </div>
                      )}
                      {item.specialCertifications && (
                        <div>
                          <Label className='text-muted-foreground font-medium'>
                            Special Certifications / Standards
                          </Label>
                          <p className='bg-muted/50 mt-1 rounded-md border p-3 font-medium'>
                            {item.specialCertifications}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer Review */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center space-x-2'>
            <CheckCircle className='h-5 w-5 text-green-500' />
            <span>Disclaimer Agreement</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='bg-muted rounded-lg p-4'>
            <p className='text-muted-foreground mb-4 text-sm leading-relaxed'>
              The deliverables provided at this stage—research documentation,
              product requirement definitions, and architectural diagrams—are
              intended solely to help define and structure your project
              requirements. These outputs do not represent a finalized product
              but serve as a foundation to assess feasibility and enable
              progression to the next stage. By engaging with this process, you
              acknowledge that the current scope is limited to these preparatory
              deliverables for product development.
            </p>
            <div className='flex items-center gap-2'>
              {formData.disclaimerAgreed ? (
                <>
                  <CheckCircle className='h-4 w-4 text-green-500' />
                  <span className='font-medium text-green-600'>
                    Agreement confirmed
                  </span>
                </>
              ) : (
                <>
                  <span className='h-4 w-4 text-red-500'>✗</span>
                  <span className='font-medium text-red-600'>
                    Agreement required
                  </span>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className='flex justify-end space-x-4'>
        <Button variant='outline' onClick={onBack}>
          Cancel
        </Button>
        <Button
          onClick={handleConfirmSubmit}
          disabled={isSubmitting}
          className='flex items-center gap-2'
        >
          <CheckCircle className='h-4 w-4' />
          {isSubmitting ? 'Submitting...' : 'Confirm & Submit'}
        </Button>
      </div>
    </div>
  );

  if (currentStep === 'review') {
    return (
      <>
        {showAcknowledgment && <AcknowledgmentPopup />}
        <ReviewPage />
      </>
    );
  }

  return (
    <>
      {showAcknowledgment && <AcknowledgmentPopup />}

      <div className='space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <Button
            onClick={onBack}
            variant='outline'
            className='flex items-center gap-2'
          >
            <ArrowLeft className='h-4 w-4' />
            Back
          </Button>
          <h1 className='text-2xl font-bold'>Assembly BOM Table</h1>
          <div className='w-16' /> {/* Spacer for alignment */}
        </div>

        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Assembly Components - Basic Info</CardTitle>
                <p className='text-muted-foreground mt-1 text-sm'>
                  Add and manage your assembly components
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='default'
                  size='sm'
                  onClick={() => {
                    // Find the first item that needs part details completion
                    const firstIncompleteItem = formData.items.find(
                      (item) =>
                        !item.type ||
                        !item.processVendor ||
                        !item.qty ||
                        !item.unitsForQty
                    );

                    if (firstIncompleteItem) {
                      const index = formData.items.findIndex(
                        (item) => item.id === firstIncompleteItem.id
                      );
                      openPartDetails(firstIncompleteItem, index);
                    } else if (formData.items.length > 0) {
                      // If all items are complete, open the first one anyway
                      openPartDetails(formData.items[0], 0);
                    }
                  }}
                  className='flex items-center gap-2'
                  disabled={formData.items.length === 0}
                >
                  Next
                  <ChevronRight className='h-4 w-4' />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className='overflow-x-auto'>
              <div className='min-w-full'>
                {/* Table Header */}
                <div
                  className='bg-muted/50 mb-4 grid gap-2 rounded-t-lg border-b p-2 pb-2'
                  style={{
                    gridTemplateColumns: 'repeat(6, minmax(120px, 1fr))'
                  }}
                >
                  <div className='text-xs font-semibold'>#</div>
                  <div className='text-xs font-semibold'>Item No.</div>
                  <div className='text-xs font-semibold'>
                    Category / Sub-Assembly
                  </div>
                  <div className='text-xs font-semibold'>Part Name</div>
                  <div className='text-xs font-semibold'>
                    Part Description/ Specifications
                  </div>
                  <div className='text-xs font-semibold'>Actions</div>
                </div>

                {/* Table Rows */}
                {formData.items.map((item, index) => (
                  <div
                    key={item.id}
                    className='grid items-center gap-2 border-b border-gray-100 py-2'
                    style={{
                      gridTemplateColumns: 'repeat(6, minmax(120px, 1fr))'
                    }}
                  >
                    {/* Row Number */}
                    <div className='text-center text-sm font-medium'>
                      {index + 1}
                    </div>

                    {/* Item No */}
                    <div className='space-y-1'>
                      <Input
                        value={item.itemNo}
                        onChange={(e) =>
                          updateItem(item.id, 'itemNo', e.target.value)
                        }
                        placeholder='V1-SA01'
                        className='text-sm'
                      />
                    </div>

                    {/* Category */}
                    <div className='space-y-1'>
                      <Input
                        value={item.categorySubAssembly}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            'categorySubAssembly',
                            e.target.value
                          )
                        }
                        placeholder='Category'
                        className='text-sm'
                      />
                    </div>

                    {/* Part Name */}
                    <div className='space-y-1'>
                      <Input
                        value={item.partName}
                        onChange={(e) =>
                          updateItem(item.id, 'partName', e.target.value)
                        }
                        placeholder='Ball Valve 12mm'
                        className='text-sm'
                        required
                      />
                    </div>

                    {/* Part Description */}
                    <div className='space-y-1'>
                      <Input
                        value={item.partDescription}
                        onChange={(e) =>
                          updateItem(item.id, 'partDescription', e.target.value)
                        }
                        placeholder='Description'
                        className='text-sm'
                      />
                    </div>

                    {/* Actions Column */}
                    <div className='flex items-center gap-1'>
                      {/* Next/Details Button */}
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => openPartDetails(item, index)}
                        className='h-8 px-3 text-sm'
                      >
                        <ChevronRight className='h-4 w-4' />
                      </Button>

                      {/* Delete Button */}
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => removeRow(item.id)}
                        disabled={formData.items.length <= 1}
                        className='h-8 w-8 p-0 text-red-500 hover:text-red-700'
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                ))}

                {/* Add Row Button */}
                <div className='mt-4 flex justify-start gap-3'>
                  <Button
                    variant='outline'
                    onClick={addNewRow}
                    className='flex items-center gap-2'
                  >
                    <Plus className='h-4 w-4' />
                    Add Row
                  </Button>

                  <Button
                    variant='outline'
                    onClick={() => setShowUploadModal(true)}
                    className='flex items-center gap-2 border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                  >
                    <Upload className='h-4 w-4' />
                    Upload
                  </Button>
                </div>
              </div>
            </div>

            {/* Disclaimer Section */}
            <div className='border-t pt-6'>
              <h3 className='mb-4 text-lg font-semibold'>Disclaimer</h3>
              <div className='bg-muted mb-4 rounded-lg p-4'>
                <p className='text-muted-foreground text-sm leading-relaxed'>
                  The deliverables provided at this stage—research
                  documentation, product requirement definitions, and
                  architectural diagrams—are intended solely to help define and
                  structure your project requirements. These outputs do not
                  represent a finalized product but serve as a foundation to
                  assess feasibility and enable progression to the next stage.
                  By engaging with this process, you acknowledge that the
                  current scope is limited to these preparatory deliverables for
                  product development.
                </p>
              </div>
              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='disclaimer'
                  checked={formData.disclaimerAgreed}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      disclaimerAgreed: checked as boolean
                    }))
                  }
                />
                <Label htmlFor='disclaimer' className='text-sm'>
                  I agree to the disclaimer above *
                </Label>
              </div>
            </div>

            {/* Submit Button */}
            <div className='mt-6 flex justify-end'>
              <Button
                onClick={handleSubmit}
                className='px-8'
                disabled={!formData.disclaimerAgreed}
              >
                Submit Assembly
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Part Details Modal */}
        {selectedItemForDetails &&
          (() => {
            const currentItem = formData.items.find(
              (item) => item.id === selectedItemForDetails.itemId
            );
            return currentItem ? (
              <PartDetailsModal
                key={currentItem.id}
                isOpen={true}
                onClose={closePartDetails}
                item={currentItem}
                itemIndex={selectedItemForDetails.index}
                onUpdate={updateItem}
              />
            ) : null;
          })()}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
            <div className='bg-background mx-4 w-full max-w-lg rounded-lg border p-6 shadow-lg'>
              <div className='mb-6'>
                <h3 className='mb-2 text-lg font-semibold'>
                  Upload Assembly Data
                </h3>
                <p className='text-muted-foreground text-sm'>
                  Upload your assembly data in the following format. You can
                  download our template to get started.
                </p>
              </div>

              <div className='space-y-4'>
                {/* Download Template Button */}
                <div className='bg-muted rounded-lg p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='text-foreground font-medium'>
                        Step 1: Download Template
                      </h4>
                      <p className='text-muted-foreground text-sm'>
                        Get our Excel template with the correct format and
                        column headers
                      </p>
                    </div>
                    <Button
                      onClick={downloadExcelTemplate}
                      className='bg-green-600 hover:bg-green-700'
                      size='sm'
                    >
                      <FileText className='mr-2 h-4 w-4' />
                      Download Template
                    </Button>
                  </div>
                </div>

                {/* Upload File Section */}
                <div className='bg-muted rounded-lg p-4'>
                  <div className='mb-3'>
                    <h4 className='text-foreground font-medium'>
                      Step 2: Upload Your File
                    </h4>
                    <p className='text-muted-foreground text-sm'>
                      Upload your completed Excel file (.xlsx format)
                    </p>
                  </div>
                  <Input
                    type='file'
                    accept='.xlsx,.xls'
                    onChange={handleFileUpload}
                    className='cursor-pointer'
                  />
                </div>
              </div>

              <div className='mt-6 flex justify-end gap-3'>
                <Button
                  variant='outline'
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
