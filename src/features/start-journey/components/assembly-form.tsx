'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle,
  Settings,
  Download,
  Upload,
  FileText,
  Edit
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

export default function AssemblyForm({ onBack, onSubmit }: AssemblyFormProps) {
  const router = useRouter();
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [currentColumnStart, setCurrentColumnStart] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);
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

  // Define column groups for horizontal scrolling
  const columnGroups = [
    {
      title: 'Basic Info',
      columns: [
        '#',
        'itemNo',
        'categorySubAssembly',
        'partName',
        'partDescription'
      ]
    },
    {
      title: 'Part Details & Advanced',
      columns: [
        'type',
        'processVendor',
        'modelNumber',
        'qty',
        'unitsForQty',
        'advanced'
      ]
    }
  ];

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

  const nextColumnGroup = () => {
    if (currentColumnStart < columnGroups.length - 1) {
      setCurrentColumnStart(currentColumnStart + 1);
    }
  };

  const prevColumnGroup = () => {
    if (currentColumnStart > 0) {
      setCurrentColumnStart(currentColumnStart - 1);
    }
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

  const handleConfirmSubmit = () => {
    setCurrentStep('form');
    setShowAcknowledgment(true);
  };

  const handleFinalSubmit = () => {
    setShowAcknowledgment(false);
    onSubmit(formData);
    router.push('/dashboard/user-dashboard');
  };

  const currentGroup = columnGroups[currentColumnStart] || columnGroups[0];

  // Ensure currentColumnStart is always valid
  useEffect(() => {
    if (currentColumnStart >= columnGroups.length) {
      setCurrentColumnStart(0);
    }
  }, [currentColumnStart, columnGroups.length]);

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
    // Don't close the modal - keep it open for upload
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
          // Reset to first column group
          setCurrentColumnStart(0);
        } else {
          alert('No valid data found in the file. Please check the format.');
        }
      } catch (error) {
        console.error('Error reading file:', error);
        alert(
          "Error reading the file. Please make sure it's a valid Excel file."
        );
      }
    };
    reader.readAsArrayBuffer(file);

    // Reset file input
    event.target.value = '';
  };

  // Review Page Component
  const ReviewPage = () => (
    <div className='w-full px-4 py-6'>
      <div className='mb-6 flex items-center justify-between'>
        <Button
          onClick={() => setCurrentStep('form')}
          variant='outline'
          className='flex items-center gap-2'
          aria-label='Back to edit'
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <h1 className='text-2xl font-bold'>Review Your Assembly Submission</h1>
        <div className='w-16' /> {/* Spacer for alignment */}
      </div>

      <div className='space-y-6'>
        {/* Assembly Summary */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Assembly Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-muted-foreground text-sm'>
              Total Components:{' '}
              <span className='text-foreground font-semibold'>
                {formData.items.length}
              </span>
            </p>
          </CardContent>
        </Card>

        {/* Assembly Components Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Assembly Components</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-6'>
              {formData.items.map((item, index) => (
                <div key={item.id} className='space-y-3 rounded-lg border p-4'>
                  <div className='flex items-center justify-between'>
                    <h4 className='text-sm font-semibold'>
                      Component {index + 1}
                    </h4>
                    <Badge variant='outline'>{item.type}</Badge>
                  </div>

                  <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Item No.
                      </Label>
                      <p className='mt-1'>{item.itemNo || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Category / Sub-Assembly
                      </Label>
                      <p className='mt-1'>
                        {item.categorySubAssembly || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Part Name
                      </Label>
                      <p className='mt-1'>{item.partName || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Part Description
                      </Label>
                      <p className='mt-1'>
                        {item.partDescription || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Process / Vendor
                      </Label>
                      <p className='mt-1'>
                        {item.processVendor || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Model Number
                      </Label>
                      <p className='mt-1'>
                        {item.modelNumber || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground font-medium'>
                        Quantity
                      </Label>
                      <p className='mt-1'>
                        {item.qty || 'Not provided'} {item.unitsForQty || ''}
                      </p>
                    </div>
                    {item.packagingRequirements && (
                      <div>
                        <Label className='text-muted-foreground font-medium'>
                          Packaging Requirements
                        </Label>
                        <p className='mt-1'>{item.packagingRequirements}</p>
                      </div>
                    )}
                    {item.specialCertifications && (
                      <div>
                        <Label className='text-muted-foreground font-medium'>
                          Special Certifications
                        </Label>
                        <p className='mt-1'>{item.specialCertifications}</p>
                      </div>
                    )}
                  </div>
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
            <div className='text-sm'>
              <Label className='text-muted-foreground font-medium'>
                Agreement Status
              </Label>
              <p className='mt-1 flex items-center gap-2'>
                {formData.disclaimerAgreed ? (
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

        {/* Action Buttons */}
        <div className='flex justify-end gap-4'>
          <Button
            variant='outline'
            onClick={() => setCurrentStep('form')}
            className='flex items-center gap-2'
            aria-label='Edit assembly'
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <Button
            onClick={handleConfirmSubmit}
            className='flex items-center gap-2'
          >
            <CheckCircle className='h-4 w-4' />
            Confirm & Submit
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {showAcknowledgment && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
          <div className='bg-background mx-4 w-full max-w-md rounded-lg border p-6 shadow-lg'>
            <div className='mb-6 text-center'>
              <CheckCircle className='mx-auto mb-4 h-16 w-16 text-green-500' />
              <h3 className='mb-2 text-lg font-semibold'>
                Assembly Submitted Successfully!
              </h3>
              <p className='text-muted-foreground text-sm'>
                Your assembly with {formData.items.length} components has been
                submitted and will be processed shortly.
              </p>
            </div>
            <Button onClick={handleFinalSubmit} className='w-full'>
              Continue to Dashboard
            </Button>
          </div>
        </div>
      )}

      {currentStep === 'review' ? (
        <ReviewPage />
      ) : (
        <div className='w-full px-4 py-6'>
          <div className='mb-6 flex items-center justify-between'>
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
                  <CardTitle>
                    Assembly Components - {currentGroup.title}
                  </CardTitle>
                  <p className='text-muted-foreground mt-1 text-sm'>
                    Add and manage your assembly components
                  </p>
                </div>

                {/* Column Navigation */}
                <div className='flex items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={prevColumnGroup}
                    disabled={currentColumnStart === 0}
                  >
                    <ChevronLeft className='h-4 w-4' />
                  </Button>

                  <span className='text-sm'>
                    {currentColumnStart + 1} of {columnGroups.length}
                  </span>

                  <Button
                    variant='outline'
                    size='sm'
                    onClick={nextColumnGroup}
                    disabled={currentColumnStart >= columnGroups.length - 1}
                  >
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
                      gridTemplateColumns: `repeat(${currentGroup.columns.length + 1}, minmax(120px, 1fr))`
                    }}
                  >
                    {currentGroup.columns.map((column) => (
                      <div key={column} className='text-xs font-semibold'>
                        {column === '#' && '#'}
                        {column === 'itemNo' && 'Item No.'}
                        {column === 'categorySubAssembly' &&
                          'Category / Sub-Assembly'}
                        {column === 'partName' && 'Part Name'}
                        {column === 'partDescription' &&
                          'Part Description/ Specifications'}
                        {column === 'type' && 'Type'}
                        {column === 'processVendor' && 'Process / Vendor'}
                        {column === 'modelNumber' &&
                          'Model Number for Reference'}
                        {column === 'qty' && 'Qty'}
                        {column === 'unitsForQty' && 'Units for QTY'}
                        {column === 'advanced' && 'Advanced'}
                      </div>
                    ))}
                    <div className='text-xs font-semibold'>Actions</div>
                  </div>

                  {/* Table Rows */}
                  {formData.items.map((item, index) => (
                    <div
                      key={item.id}
                      className='grid items-center gap-2 border-b border-gray-100 py-2'
                      style={{
                        gridTemplateColumns: `repeat(${currentGroup.columns.length + 1}, minmax(120px, 1fr))`
                      }}
                    >
                      {currentGroup.columns.map((column) => (
                        <div key={column} className='space-y-1'>
                          {column === '#' && (
                            <div className='text-center text-sm font-medium'>
                              {index + 1}
                            </div>
                          )}

                          {column === 'itemNo' && (
                            <Input
                              value={item.itemNo}
                              onChange={(e) =>
                                updateItem(item.id, 'itemNo', e.target.value)
                              }
                              placeholder='V1-SA01'
                              className='text-sm'
                            />
                          )}

                          {column === 'categorySubAssembly' && (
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
                          )}

                          {column === 'partName' && (
                            <Input
                              value={item.partName}
                              onChange={(e) =>
                                updateItem(item.id, 'partName', e.target.value)
                              }
                              placeholder='Ball Valve 12mm Barb'
                              className='text-sm'
                              required
                            />
                          )}

                          {column === 'partDescription' && (
                            <Input
                              value={item.partDescription}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  'partDescription',
                                  e.target.value
                                )
                              }
                              placeholder='Description'
                              className='text-sm'
                            />
                          )}

                          {column === 'type' && (
                            <Select
                              value={item.type}
                              onValueChange={(
                                value: 'Manufactured' | 'Bought Out'
                              ) => updateItem(item.id, 'type', value)}
                            >
                              <SelectTrigger className='text-sm'>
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
                          )}

                          {column === 'processVendor' && (
                            <Input
                              value={item.processVendor}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  'processVendor',
                                  e.target.value
                                )
                              }
                              placeholder='CNC Milling'
                              className='text-sm'
                              required
                            />
                          )}

                          {column === 'modelNumber' && (
                            <Input
                              value={item.modelNumber}
                              onChange={(e) =>
                                updateItem(
                                  item.id,
                                  'modelNumber',
                                  e.target.value
                                )
                              }
                              placeholder='Model No.'
                              className='text-sm'
                            />
                          )}

                          {column === 'qty' && (
                            <Input
                              value={item.qty}
                              onChange={(e) =>
                                updateItem(item.id, 'qty', e.target.value)
                              }
                              placeholder='1'
                              className='text-sm'
                              type='number'
                            />
                          )}

                          {column === 'unitsForQty' && (
                            <Select
                              value={item.unitsForQty}
                              onValueChange={(value) =>
                                updateItem(item.id, 'unitsForQty', value)
                              }
                            >
                              <SelectTrigger className='text-sm'>
                                <SelectValue placeholder='Units' />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value='pcs'>Pcs</SelectItem>
                                <SelectItem value='kg'>Kg</SelectItem>
                                <SelectItem value='m'>Meters</SelectItem>
                                <SelectItem value='liters'>Liters</SelectItem>
                                <SelectItem value='sets'>Sets</SelectItem>
                              </SelectContent>
                            </Select>
                          )}

                          {column === 'advanced' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant='outline'
                                  size='sm'
                                  className='h-9 w-full text-sm'
                                >
                                  <Settings className='mr-2 h-4 w-4' />
                                  Advanced
                                </Button>
                              </DialogTrigger>
                              <DialogContent className='max-w-md'>
                                <DialogHeader>
                                  <DialogTitle>
                                    Advanced Settings - Item{' '}
                                    {item.itemNo ||
                                      `#${formData.items.indexOf(item) + 1}`}
                                  </DialogTitle>
                                </DialogHeader>
                                <div className='space-y-4'>
                                  <div>
                                    <Label
                                      htmlFor={`packaging-${item.id}`}
                                      className='text-sm font-medium'
                                    >
                                      Packaging Requirements (Optional)
                                    </Label>
                                    <Textarea
                                      id={`packaging-${item.id}`}
                                      value={item.packagingRequirements || ''}
                                      onChange={(e) =>
                                        updateItem(
                                          item.id,
                                          'packagingRequirements',
                                          e.target.value
                                        )
                                      }
                                      placeholder='Standard, Custom protective packaging, Labeling etc.'
                                      className='mt-1 text-sm'
                                      rows={3}
                                    />
                                  </div>
                                  <div>
                                    <Label
                                      htmlFor={`certifications-${item.id}`}
                                      className='text-sm font-medium'
                                    >
                                      Special Certifications / Standards
                                      (Optional)
                                    </Label>
                                    <Textarea
                                      id={`certifications-${item.id}`}
                                      value={item.specialCertifications || ''}
                                      onChange={(e) =>
                                        updateItem(
                                          item.id,
                                          'specialCertifications',
                                          e.target.value
                                        )
                                      }
                                      placeholder='ISO, RoHS, UL, etc'
                                      className='mt-1 text-sm'
                                      rows={3}
                                    />
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      ))}

                      {/* Actions Column */}
                      <div className='flex items-center gap-1'>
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
                    architectural diagrams—are intended solely to help define
                    and structure your project requirements. These outputs do
                    not represent a finalized product but serve as a foundation
                    to assess feasibility and enable progression to the next
                    stage. By engaging with this process, you acknowledge that
                    the current scope is limited to these preparatory
                    deliverables for product development.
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

          {/* Acknowledgment Modal */}
          {showAcknowledgment && (
            <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
              <div className='bg-background mx-4 w-full max-w-md rounded-lg border p-6 shadow-lg'>
                <div className='mb-6 text-center'>
                  <CheckCircle className='mx-auto mb-4 h-16 w-16 text-green-500' />
                  <h3 className='mb-2 text-lg font-semibold'>
                    Assembly Submitted Successfully!
                  </h3>
                  <p className='text-muted-foreground text-sm'>
                    Your assembly with {formData.items.length} components has
                    been submitted and will be processed shortly.
                  </p>
                </div>
                <Button onClick={handleFinalSubmit} className='w-full'>
                  Continue to Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
