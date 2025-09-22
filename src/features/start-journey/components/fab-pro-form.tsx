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
import { ArrowLeft, Upload } from 'lucide-react';

interface FabProFormData {
  partName: string;
  quantity: string;
  materialType: string;
  materialGrade: string;
  requiresQC: string;
}

interface FabProFormProps {
  onBack: () => void;
  onSubmit: (data: FabProFormData) => void;
}

export default function FabProForm({ onBack, onSubmit }: FabProFormProps) {
  const [formData, setFormData] = useState<FabProFormData>({
    partName: '',
    quantity: '',
    materialType: '',
    materialGrade: '',
    requiresQC: ''
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleInputChange = (
    field: keyof FabProFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.size <= 10 * 1024 * 1024) {
      // 10MB limit
      setSelectedFile(file);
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

    // If QC is required, file upload is mandatory
    if (formData.requiresQC === 'yes' && !selectedFile) {
      alert('QC verification requires file upload. Please upload advanced documentation.');
      return;
    }

    onSubmit(formData);
  };

  return (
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
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            {/* Part Name / ID */}
            <div className='space-y-2'>
              <Label htmlFor='partName'>Part Name / ID *</Label>
              <Input
                id='partName'
                value={formData.partName}
                onChange={(e) =>
                  handleInputChange('partName', e.target.value)
                }
                placeholder='Enter part name or ID'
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
                Optional - specify if you have specific grade requirements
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

            {/* Conditional File Upload */}
            {formData.requiresQC === 'yes' && (
              <div className='space-y-2'>
                <Label htmlFor='fileUpload'>
                  Upload Advanced Documentation *
                </Label>
                <div className='flex items-center space-x-2'>
                  <Input
                    id='fileUpload'
                    type='file'
                    onChange={handleFileChange}
                    accept='.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.dwg,.step,.stp'
                    className='hidden'
                  />
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => document.getElementById('fileUpload')?.click()}
                    className='flex items-center space-x-2'
                  >
                    <Upload className='h-4 w-4' />
                    <span>Upload File</span>
                  </Button>
                  {selectedFile && (
                    <span className='text-muted-foreground text-sm'>
                      {selectedFile.name} (
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  )}
                </div>
                <p className='text-muted-foreground text-xs'>
                  Required when QC verification is selected. Upload technical drawings, specifications, or quality requirements. Max 10 MB.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className='flex justify-end space-x-4 pt-6'>
          <Button type='button' variant='outline' onClick={onBack}>
            Cancel
          </Button>
          <Button type='submit' size='lg'>
            Submit FAB & PRO Form
          </Button>
        </div>
      </form>
    </div>
  );
}