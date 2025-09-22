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
  processFlow: string;
  subProcess: string;
  postProcessing: string;
  qcNotes: string;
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
    requiresQC: '',
    processFlow: '',
    subProcess: '',
    postProcessing: '',
    qcNotes: ''
  });

  const [selectedFiles, setSelectedFiles] = useState<{
    advanced: File | null;
    drawing2d: File | null;
  }>({
    advanced: null,
    drawing2d: null
  });

  const handleInputChange = (field: keyof FabProFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (
    fileType: 'advanced' | 'drawing2d',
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

    // If QC is required, additional fields and files are mandatory
    if (formData.requiresQC === 'yes') {
      if (
        !formData.processFlow ||
        !selectedFiles.advanced ||
        !selectedFiles.drawing2d
      ) {
        alert(
          'QC verification requires process flow, advanced documentation, and 2D file upload.'
        );
        return;
      }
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
            {/* Part Name */}
            <div className='space-y-2'>
              <Label htmlFor='partName'>Part Name *</Label>
              <Input
                id='partName'
                value={formData.partName}
                onChange={(e) => handleInputChange('partName', e.target.value)}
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
                onChange={(e) => handleInputChange('quantity', e.target.value)}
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

            {/* Conditional QC Fields */}
            {formData.requiresQC === 'yes' && (
              <>
                {/* Process Flow */}
                <div className='space-y-2'>
                  <Label htmlFor='processFlow'>
                    Recommended Process flow for fabrication *
                  </Label>
                  <Select
                    value={formData.processFlow}
                    onValueChange={(value) =>
                      handleInputChange('processFlow', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select fabrication process' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='cnc-machining'>
                        CNC Machining
                      </SelectItem>
                      <SelectItem value='casting'>Casting</SelectItem>
                      <SelectItem value='sheet-metal'>
                        Sheet Metal Forming
                      </SelectItem>
                      <SelectItem value='injection-molding'>
                        Injection Molding
                      </SelectItem>
                      <SelectItem value='3d-printing'>
                        Additive Manufacturing (3D Printing)
                      </SelectItem>
                      <SelectItem value='forging'>Forging</SelectItem>
                      <SelectItem value='welding'>Welding</SelectItem>
                      <SelectItem value='other'>Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className='text-muted-foreground text-xs'>
                    Step by step process of how you would like to proceed with
                    fabrication
                  </p>
                </div>

                {/* Sub Process */}
                {formData.processFlow && (
                  <div className='space-y-2'>
                    <Label htmlFor='subProcess'>
                      Sub Process / Machine Type
                    </Label>
                    <Select
                      value={formData.subProcess}
                      onValueChange={(value) =>
                        handleInputChange('subProcess', value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Select sub process' />
                      </SelectTrigger>
                      <SelectContent>
                        {formData.processFlow === '3d-printing' && (
                          <>
                            <SelectItem value='fdm-abs'>FDM - ABS</SelectItem>
                            <SelectItem value='fdm-petg'>FDM - PETG</SelectItem>
                            <SelectItem value='fdm-pla'>FDM - PLA</SelectItem>
                            <SelectItem value='sla-resin'>
                              SLA - Resin
                            </SelectItem>
                            <SelectItem value='sls-nylon'>
                              SLS - Nylon
                            </SelectItem>
                          </>
                        )}
                        {formData.processFlow === 'cnc-machining' && (
                          <>
                            <SelectItem value='3-axis'>3-Axis CNC</SelectItem>
                            <SelectItem value='4-axis'>4-Axis CNC</SelectItem>
                            <SelectItem value='5-axis'>5-Axis CNC</SelectItem>
                            <SelectItem value='lathe'>CNC Lathe</SelectItem>
                          </>
                        )}
                        {formData.processFlow === 'casting' && (
                          <>
                            <SelectItem value='sand-casting'>
                              Sand Casting
                            </SelectItem>
                            <SelectItem value='investment-casting'>
                              Investment Casting
                            </SelectItem>
                            <SelectItem value='die-casting'>
                              Die Casting
                            </SelectItem>
                          </>
                        )}
                        {formData.processFlow === 'sheet-metal' && (
                          <>
                            <SelectItem value='laser-cutting'>
                              Laser Cutting
                            </SelectItem>
                            <SelectItem value='punching'>Punching</SelectItem>
                            <SelectItem value='bending'>Bending</SelectItem>
                            <SelectItem value='stamping'>Stamping</SelectItem>
                          </>
                        )}
                        <SelectItem value='other'>Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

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

                {/* QC Notes */}
                <div className='space-y-2'>
                  <Label htmlFor='qcNotes'>QC Notes & Remarks</Label>
                  <Textarea
                    id='qcNotes'
                    value={formData.qcNotes}
                    onChange={(e) =>
                      handleInputChange('qcNotes', e.target.value)
                    }
                    placeholder='tolerances, inspection points, test requirements, critical dimensions, certifications etc.'
                    rows={4}
                  />
                </div>

                {/* Advanced Documentation Upload */}
                <div className='space-y-2'>
                  <Label htmlFor='advancedUpload'>
                    Upload Advanced Documentation *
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
                        {(selectedFiles.advanced.size / 1024 / 1024).toFixed(2)}{' '}
                        MB)
                      </span>
                    )}
                  </div>
                  <p className='text-muted-foreground text-xs'>
                    Required when QC verification is selected. Max 10 MB.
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
                        {(selectedFiles.drawing2d.size / 1024 / 1024).toFixed(
                          2
                        )}{' '}
                        MB)
                      </span>
                    )}
                  </div>
                  <p className='text-muted-foreground text-xs'>
                    Upload 2D technical drawings. Max 10 MB.
                  </p>
                </div>
              </>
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
