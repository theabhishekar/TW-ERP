'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, CheckCircle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Heading } from '@/components/ui/heading';
import { useRouter } from 'next/navigation';

interface PartInfo {
  name: string;
  capability: string;
  material: string;
  quantity: string;
  file: File | null;
}

interface AssemblyFormData {
  cadFiles: File[];
  bomFiles: File[];
  assemblyInstructions: string;
  assemblyFiles: File[];
  postAssemblyFinish: string;
  partName: string;
  partCapability: string;
  materialType: string;
  quantity: string;
  relatedFiles: File[];
  specialCertificationFiles: File[];
  packagingRequirementFiles: File[];
  parts: PartInfo[];
  termsAccepted: boolean;
}

interface AssemblyFormProps {
  onBack: () => void;
  onSubmit: (data: AssemblyFormData) => void;
}

export default function AssemblyForm({ onBack, onSubmit }: AssemblyFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<'form' | 'review'>('form');
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [formData, setFormData] = useState<AssemblyFormData>({
    cadFiles: [],
    bomFiles: [],
    assemblyInstructions: '',
    assemblyFiles: [],
    postAssemblyFinish: '',
    partName: '',
    partCapability: '',
    materialType: '',
    quantity: '',
    relatedFiles: [],
    specialCertificationFiles: [],
    packagingRequirementFiles: [],
    parts: [{ name: '', capability: '', material: '', quantity: '', file: null }],
    termsAccepted: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAdvanceRequirements, setShowAdvanceRequirements] = useState(false);

  const handleFileChange = (field: keyof AssemblyFormData, files: FileList | null) => {
    if (files) {
      setFormData(prev => ({
        ...prev,
        [field]: Array.from(files)
      }));
      // Clear error for this field
      if (errors[field]) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    }
  };

  const handleInputChange = (field: keyof AssemblyFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Helper functions for managing parts array
  const updatePartField = (index: number, field: keyof PartInfo, value: string | File | null) => {
    setFormData(prev => ({
      ...prev,
      parts: prev.parts.map((part, i) => 
        i === index ? { ...part, [field]: value } : part
      )
    }));
  };

  const addPart = () => {
    setFormData(prev => ({
      ...prev,
      parts: [...prev.parts, { name: '', capability: '', material: '', quantity: '', file: null }]
    }));
  };

  const removePart = (index: number) => {
    if (formData.parts.length > 1) {
      setFormData(prev => ({
        ...prev,
        parts: prev.parts.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (formData.cadFiles.length === 0) {
      newErrors.cadFiles = 'Please upload at least one CAD file';
    }
    if (formData.bomFiles.length === 0) {
      newErrors.bomFiles = 'Please upload BOM files';
    }
    if (!formData.assemblyInstructions.trim()) {
      newErrors.assemblyInstructions = 'Please provide assembly instructions';
    }
    if (!formData.partName.trim()) {
      newErrors.partName = 'Please enter the part name';
    }
    if (!formData.partCapability.trim()) {
      newErrors.partCapability = 'Please describe the part capability';
    }
    if (!formData.materialType.trim()) {
      newErrors.materialType = 'Please specify the material type';
    }
    if (!formData.quantity.trim()) {
      newErrors.quantity = 'Please enter the quantity';
    }
    if (formData.relatedFiles.length === 0) {
      newErrors.relatedFiles = 'Please upload at least one related file';
    }
    
    // Validate parts in advance requirements
    formData.parts.forEach((part, index) => {
      if (!part.name.trim()) {
        newErrors[`parts.${index}.name`] = `Part ${index + 1}: Name is required`;
      }
      if (!part.capability.trim()) {
        newErrors[`parts.${index}.capability`] = `Part ${index + 1}: Capability is required`;
      }
      if (!part.material.trim()) {
        newErrors[`parts.${index}.material`] = `Part ${index + 1}: Material is required`;
      }
      if (!part.quantity.trim()) {
        newErrors[`parts.${index}.quantity`] = `Part ${index + 1}: Quantity is required`;
      }
      if (!part.file) {
        newErrors[`parts.${index}.file`] = `Part ${index + 1}: File is required`;
      }
    });
    
    if (!formData.termsAccepted) {
      newErrors.termsAccepted = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Move to review step instead of immediate submission
      setCurrentStep('review');
    }
  };

  const handleFinalSubmit = () => {
    setShowAcknowledgment(true);
  };

  const handleAcknowledgmentClose = () => {
    setShowAcknowledgment(false);
    onSubmit(formData);
    router.push('/dashboard/user-dashboard');
  };

  // Helper function to display file information
  const displayFileInfo = (files: File[]) => {
    if (files.length === 0) return 'No files uploaded';
    if (files.length === 1) {
      return `${files[0].name} (${(files[0].size / 1024 / 1024).toFixed(2)} MB)`;
    }
    return `${files.length} files uploaded: ${files.map(file => 
      `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`
    ).join(', ')}`;
  };

  // Acknowledgment Popup Component
  const AcknowledgmentPopup = () => (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='mx-4 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg'>
        <div className='mb-6 text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
            <CheckCircle className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='mb-2 text-xl font-semibold text-gray-900'>Application Submitted Successfully!</h2>
          <p className='text-sm text-gray-600'>
            Thank you for submitting your application. Your submission has been received and is now under review.
          </p>
        </div>
        
        <div className='mb-6 space-y-3 rounded-lg bg-gray-50 p-4'>
          <h3 className='font-medium text-gray-900'>What happens next?</h3>
          <ul className='space-y-2 text-sm text-gray-600'>
            <li className='flex items-start space-x-2'>
              <span className='mt-1 h-1.5 w-1.5 rounded-full bg-gray-400'></span>
              <span>Our team will review your application within 5-7 business days</span>
            </li>
            <li className='flex items-start space-x-2'>
              <span className='mt-1 h-1.5 w-1.5 rounded-full bg-gray-400'></span>
              <span>You will receive an email notification with the review status</span>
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
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center space-x-4'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setCurrentStep('form')}
          className='flex items-center space-x-2'
        >
          <ArrowLeft className='h-4 w-4' />
          <span>Back to Edit</span>
        </Button>
        <Heading
          title='Review Your Assembly Submission'
          description='Please review your answers before final submission'
        />
      </div>

      <div className='space-y-6'>
        {/* Assembly Information Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Assembly Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-4'>
              <div>
                <Label className='text-sm font-medium text-muted-foreground'>Upload 3D Files (CAD / Models of parts & assembly) *</Label>
                <p className='mt-1 text-sm'>{displayFileInfo(formData.cadFiles)}</p>
              </div>
              <div>
                <Label className='text-sm font-medium text-muted-foreground'>BOM (Bill of Materials) *</Label>
                <p className='mt-1 text-sm'>{displayFileInfo(formData.bomFiles)}</p>
              </div>
              <div>
                <Label className='text-sm font-medium text-muted-foreground'>Assembly Instructions / Process Flow *</Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>{formData.assemblyInstructions || 'Not provided'}</p>
              </div>
              <div>
                <Label className='text-sm font-medium text-muted-foreground'>Assembly Instructions (File Upload)</Label>
                <p className='mt-1 text-sm'>{displayFileInfo(formData.assemblyFiles)}</p>
              </div>
              <div>
                <Label className='text-sm font-medium text-muted-foreground'>Post-assembly Finish / Treatment (if any)</Label>
                <p className='mt-1 text-sm whitespace-pre-wrap'>{formData.postAssemblyFinish || 'Not provided'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advance Requirements Review (only if files are uploaded) */}
        {(formData.specialCertificationFiles.length > 0 || formData.packagingRequirementFiles.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <CheckCircle className='h-5 w-5 text-green-500' />
                <span>Advance Requirements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-4'>
                {formData.specialCertificationFiles.length > 0 && (
                  <div>
                    <Label className='text-sm font-medium text-muted-foreground'>Special Certifications / Standards</Label>
                    <p className='mt-1 text-sm'>{displayFileInfo(formData.specialCertificationFiles)}</p>
                  </div>
                )}
                {formData.packagingRequirementFiles.length > 0 && (
                  <div>
                    <Label className='text-sm font-medium text-muted-foreground'>Packaging Requirements</Label>
                    <p className='mt-1 text-sm'>{displayFileInfo(formData.packagingRequirementFiles)}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Terms & Conditions Review */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <CheckCircle className='h-5 w-5 text-green-500' />
              <span>Terms & Conditions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <Label className='text-sm font-medium text-muted-foreground'>Terms & Conditions Agreement *</Label>
              <p className='mt-1 text-sm'>{formData.termsAccepted ? 'Accepted' : 'Not accepted'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Buttons */}
      <div className='flex justify-between pt-6'>
        <Button 
          type='button' 
          variant='outline' 
          onClick={() => setCurrentStep('form')}
          className='flex items-center space-x-2'
        >
          <ArrowLeft className='h-4 w-4' />
          <span>Back to Edit</span>
        </Button>
        <div className='space-x-4'>
          <Button type='button' variant='outline' onClick={onBack}>
            Cancel
          </Button>
          <Button onClick={handleFinalSubmit} size='lg'>
            Submit Assembly Form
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
        <div className='space-y-6'>
      {/* Header with Back Button */}
      <div className='flex items-center space-x-4'>
        <Button
          variant='outline'
          size='sm'
          onClick={onBack}
          className='flex items-center space-x-2'
        >
          <ArrowLeft className='h-4 w-4' />
          <span>Back</span>
        </Button>
        <Heading
          title='Assembly Form'
          description='Fabrication & Production Requirements for Assembly'
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assembly Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Upload 3D Files */}
            <div className='space-y-2'>
              <Label htmlFor='cadFiles'>Upload 3D Files (CAD / Models of parts & assembly) *</Label>
              <Input
                id='cadFiles'
                type='file'
                multiple
                accept='.pdf,.dwg,.step,.stp,.iges,.igs,.stl,.obj,.3dm,.x_t,.prt,.asm,.sldprt,.sldasm'
                onChange={(e) => handleFileChange('cadFiles', e.target.files)}
                className='cursor-pointer'
              />
              <p className='text-sm text-muted-foreground'>
                Upload CAD files, 3D models, or PDF drawings. Accepted formats: PDF, STEP, IGES, STL, SolidWorks, etc.
              </p>
              {formData.cadFiles.length > 0 && (
                <div className='text-sm text-muted-foreground'>
                  Selected files: {formData.cadFiles.map(file => file.name).join(', ')}
                </div>
              )}
              {errors.cadFiles && <p className='text-sm text-destructive'>{errors.cadFiles}</p>}
            </div>

            {/* BOM Upload */}
            <div className='space-y-2'>
              <Label htmlFor='bomFiles'>BOM (Bill of Materials) *</Label>
              <Input
                id='bomFiles'
                type='file'
                multiple
                accept='.step,.stp,.xlsx,.xls,.csv,.pdf,.doc,.docx'
                onChange={(e) => handleFileChange('bomFiles', e.target.files)}
                className='cursor-pointer'
              />
              <p className='text-muted-foreground text-xs'>
                Upload Bill of Materials. Max 10 MB.
              </p>
              {formData.bomFiles.length > 0 && (
                <div className='text-sm text-muted-foreground'>
                  Selected files: {formData.bomFiles.map(file => file.name).join(', ')}
                </div>
              )}
              {errors.bomFiles && <p className='text-sm text-destructive'>{errors.bomFiles}</p>}
            </div>

            {/* Assembly Instructions */}
            <div className='space-y-2'>
              <Label htmlFor='assemblyInstructions'>Assembly Instructions / Process Flow *</Label>
              <Textarea
                id='assemblyInstructions'
                placeholder='Describe the assembly steps, sequence, tools required, jigs/fixtures, special handling requirements...'
                className='min-h-[120px]'
                value={formData.assemblyInstructions}
                onChange={(e) => handleInputChange('assemblyInstructions', e.target.value)}
              />
              {errors.assemblyInstructions && <p className='text-sm text-destructive'>{errors.assemblyInstructions}</p>}
            </div>

            {/* Assembly Instructions File Upload */}
            <div className='space-y-2'>
              <Label htmlFor='assemblyFiles'>Assembly Instructions (File Upload)</Label>
              <Input
                id='assemblyFiles'
                type='file'
                multiple
                accept='.pdf,.doc,.docx,.txt,.xlsx,.xls'
                onChange={(e) => handleFileChange('assemblyFiles', e.target.files)}
                className='cursor-pointer'
              />
              <p className='text-sm text-muted-foreground'>
                Optional: Upload assembly instruction documents, process flow charts, or detailed procedures
              </p>
              {formData.assemblyFiles.length > 0 && (
                <div className='text-sm text-muted-foreground'>
                  Selected files: {formData.assemblyFiles.map(file => file.name).join(', ')}
                </div>
              )}
            </div>

            {/* Post-assembly Finish */}
            <div className='space-y-2'>
              <Label htmlFor='postAssemblyFinish'>Post-assembly Finish / Treatment (if any)</Label>
              <Textarea
                id='postAssemblyFinish'
                placeholder='e.g. Painted, Powder Coated, Assembled & Tested, Surface treatments, Quality checks, etc.'
                className='min-h-[80px]'
                value={formData.postAssemblyFinish}
                onChange={(e) => handleInputChange('postAssemblyFinish', e.target.value)}
              />
            </div>

            {/* Part Information Section */}
            <div className='space-y-4 pt-4'>
              <h3 className='text-lg font-medium'>Part Information</h3>
              
              <div className='space-y-2'>
                <Label htmlFor='partName'>Name of the part *</Label>
                <Input
                  id='partName'
                  type='text'
                  placeholder='Enter the part name'
                  value={formData.partName}
                  onChange={(e) => handleInputChange('partName', e.target.value)}
                />
                {errors.partName && <p className='text-sm text-destructive'>{errors.partName}</p>}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='partCapability'>Capability of the part *</Label>
                <Input
                  id='partCapability'
                  type='text'
                  placeholder='Describe the part functionality/capability'
                  value={formData.partCapability}
                  onChange={(e) => handleInputChange('partCapability', e.target.value)}
                />
                {errors.partCapability && <p className='text-sm text-destructive'>{errors.partCapability}</p>}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='materialType'>Type of Material *</Label>
                <Input
                  id='materialType'
                  type='text'
                  placeholder='e.g. Aluminum, Steel, Plastic, etc.'
                  value={formData.materialType}
                  onChange={(e) => handleInputChange('materialType', e.target.value)}
                />
                {errors.materialType && <p className='text-sm text-destructive'>{errors.materialType}</p>}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='quantity'>Quantity *</Label>
                <Input
                  id='quantity'
                  type='text'
                  placeholder='Enter quantity needed'
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value)}
                />
                {errors.quantity && <p className='text-sm text-destructive'>{errors.quantity}</p>}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='relatedFiles'>Related File *</Label>
                <Input
                  id='relatedFiles'
                  type='file'
                  multiple
                  accept='.step,.stp,.pdf'
                  onChange={(e) => handleFileChange('relatedFiles', e.target.files)}
                  className='cursor-pointer'
                />
                <p className='text-sm text-muted-foreground'>
                  Upload PDF or STEP files related to the part
                </p>
                {formData.relatedFiles.length > 0 && (
                  <div className='text-sm text-muted-foreground'>
                    Selected files: {formData.relatedFiles.map(file => file.name).join(', ')}
                  </div>
                )}
                {errors.relatedFiles && <p className='text-sm text-destructive'>{errors.relatedFiles}</p>}
              </div>
            </div>

            {/* Advance Requirements Section */}
            <div className='space-y-4 pt-4'>
              <div className='flex items-center space-x-2'>
                <Label className='text-base font-medium'>Advance Requirements</Label>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowAdvanceRequirements(!showAdvanceRequirements)}
                  className='p-1 h-6 w-6 hover:bg-gray-100'
                >
                  {showAdvanceRequirements ? (
                    <ChevronUp className='h-3 w-3' />
                  ) : (
                    <ChevronDown className='h-3 w-3' />
                  )}
                </Button>
              </div>

              {/* Advance Requirements Questions (shown when expanded) */}
              {showAdvanceRequirements && (
                <div className='space-y-4'>
                  {/* Special Certifications */}
                  <div className='space-y-2'>
                    <Label htmlFor='specialCertificationFiles'>Special Certifications / Standards</Label>
                    <Input
                      id='specialCertificationFiles'
                      type='file'
                      multiple
                      accept='.step,.stp,.pdf'
                      onChange={(e) => handleFileChange('specialCertificationFiles', e.target.files)}
                      className='cursor-pointer'
                    />
                    <p className='text-sm text-muted-foreground'>
                      Upload STEP files or PDF documents for certifications (ISO, RoHS, UL, etc.)
                    </p>
                    {formData.specialCertificationFiles.length > 0 && (
                      <div className='text-sm text-muted-foreground'>
                        Selected files: {formData.specialCertificationFiles.map(file => file.name).join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Packaging Requirements */}
                  <div className='space-y-2'>
                    <Label htmlFor='packagingRequirementFiles'>Packaging Requirements</Label>
                    <Input
                      id='packagingRequirementFiles'
                      type='file'
                      multiple
                      accept='.step,.stp,.pdf'
                      onChange={(e) => handleFileChange('packagingRequirementFiles', e.target.files)}
                      className='cursor-pointer'
                    />
                    <p className='text-sm text-muted-foreground'>
                      Upload STEP files or PDF documents for packaging specifications (Standard, Custom protective packaging, Labeling etc.)
                    </p>
                    {formData.packagingRequirementFiles.length > 0 && (
                      <div className='text-sm text-muted-foreground'>
                        Selected files: {formData.packagingRequirementFiles.map(file => file.name).join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Parts Table */}
                  <div className='space-y-3'>
                    <Label className='text-sm font-medium'>Part Information</Label>
                    <div className='border rounded-lg overflow-hidden'>
                      <table className='w-full'>
                        <thead className='bg-gray-50'>
                          <tr>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>Name</th>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>Capability</th>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>Material</th>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>Quantity</th>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>File</th>
                            <th className='px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase'>Action</th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-200'>
                          {formData.parts.map((part, index) => (
                            <tr key={index} className='bg-white'>
                              <td className='px-3 py-2'>
                                <Input
                                  type='text'
                                  placeholder='Part name'
                                  value={part.name}
                                  onChange={(e) => updatePartField(index, 'name', e.target.value)}
                                  className='w-full min-w-[100px] text-sm'
                                />
                                {errors[`parts.${index}.name`] && (
                                  <p className='text-xs text-destructive mt-1'>{errors[`parts.${index}.name`]}</p>
                                )}
                              </td>
                              <td className='px-3 py-2'>
                                <Input
                                  type='text'
                                  placeholder='Capability'
                                  value={part.capability}
                                  onChange={(e) => updatePartField(index, 'capability', e.target.value)}
                                  className='w-full min-w-[120px] text-sm'
                                />
                                {errors[`parts.${index}.capability`] && (
                                  <p className='text-xs text-destructive mt-1'>{errors[`parts.${index}.capability`]}</p>
                                )}
                              </td>
                              <td className='px-3 py-2'>
                                <Input
                                  type='text'
                                  placeholder='Material'
                                  value={part.material}
                                  onChange={(e) => updatePartField(index, 'material', e.target.value)}
                                  className='w-full min-w-[100px] text-sm'
                                />
                                {errors[`parts.${index}.material`] && (
                                  <p className='text-xs text-destructive mt-1'>{errors[`parts.${index}.material`]}</p>
                                )}
                              </td>
                              <td className='px-3 py-2'>
                                <Input
                                  type='text'
                                  placeholder='Qty'
                                  value={part.quantity}
                                  onChange={(e) => updatePartField(index, 'quantity', e.target.value)}
                                  className='w-full min-w-[70px] text-sm'
                                />
                                {errors[`parts.${index}.quantity`] && (
                                  <p className='text-xs text-destructive mt-1'>{errors[`parts.${index}.quantity`]}</p>
                                )}
                              </td>
                              <td className='px-3 py-2'>
                                <Input
                                  type='file'
                                  accept='.step,.stp,.pdf'
                                  onChange={(e) => updatePartField(index, 'file', e.target.files?.[0] || null)}
                                  className='w-full min-w-[120px] text-sm cursor-pointer'
                                />
                                {part.file && (
                                  <p className='text-xs text-muted-foreground mt-1'>{part.file.name}</p>
                                )}
                                {errors[`parts.${index}.file`] && (
                                  <p className='text-xs text-destructive mt-1'>{errors[`parts.${index}.file`]}</p>
                                )}
                              </td>
                              <td className='px-3 py-2'>
                                {formData.parts.length > 1 && (
                                  <Button
                                    type='button'
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => removePart(index)}
                                    className='h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50'
                                  >
                                    <Trash2 className='h-4 w-4' />
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    {/* Add Part Button */}
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={addPart}
                      className='flex items-center space-x-2'
                    >
                      <Plus className='h-4 w-4' />
                      <span>Add Part</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className='space-y-4 rounded-lg border p-4 bg-muted/50'>
              <div className='space-y-2'>
                <h4 className='font-semibold text-sm'>Disclaimer:</h4>
                <p className='text-sm text-muted-foreground leading-relaxed'>
                  Fabrication and production will only commence after 100% advance payment is received. 
                  Orders are eligible for Pan-India delivery (delivery charges applicable) or self-collection 
                  from our facility. Lead times and delivery schedules will be confirmed post-payment and 
                  file validation. By submitting this form, you acknowledge and agree to these terms.
                </p>
              </div>

              <div className='flex items-start space-x-3'>
                <Checkbox
                  id='termsAccepted'
                  checked={formData.termsAccepted}
                  onCheckedChange={(checked) => handleInputChange('termsAccepted', !!checked)}
                />
                <div className='space-y-1 leading-none'>
                  <Label htmlFor='termsAccepted' className='text-sm font-medium'>
                    Terms & Conditions Agreement *
                  </Label>
                  <p className='text-xs text-muted-foreground'>
                    I acknowledge and agree to the terms and conditions stated above
                  </p>
                </div>
              </div>
              {errors.termsAccepted && <p className='text-sm text-destructive'>{errors.termsAccepted}</p>}
            </div>

            {/* Submit Buttons */}
            <div className='flex gap-4 pt-6'>
              <Button type='button' variant='outline' onClick={onBack} className='flex-1'>
                Cancel
              </Button>
              <Button type='submit' className='flex-1'>
                Submit Assembly Form
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
      )}
    </>
  );
}