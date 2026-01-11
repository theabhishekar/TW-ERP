// @ts-nocheck
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFormIntegration } from '../utils/form-integration';
import { toast } from 'sonner';

export default function FormIntegrationDemo() {
  const { submitPDProject, submitFabProOrder } = useFormIntegration();

  const [pdFormData, setPdFormData] = useState({
    projectTitle: '',
    organizationName: '',
    projectDuration: '6 months'
  });

  const [fabProFormData, setFabProFormData] = useState({
    quantity: '',
    materialType: '',
    processFlow: ''
  });

  const handlePDSubmit = () => {
    if (!pdFormData.projectTitle || !pdFormData.organizationName) {
      toast.error('Please fill in required fields');
      return;
    }

    submitPDProject(pdFormData);
    toast.success('PD Project added to dashboard!');
    setPdFormData({
      projectTitle: '',
      organizationName: '',
      projectDuration: '6 months'
    });
  };

  const handleFabProSubmit = () => {
    if (!fabProFormData.materialType || !fabProFormData.processFlow) {
      toast.error('Please fill in required fields');
      return;
    }

    // Provide minimal required fields expected by submitFabProOrder
    submitFabProOrder(
      {
        partName: 'Demo Part',
        quantity: fabProFormData.quantity || '1',
        materialType: fabProFormData.materialType,
        requiresQC: 'no',
        processFlow: fabProFormData.processFlow
      },
      'Sample Fab Order'
    );
    toast.success('Fab & Mfg Order added to dashboard!');
    setFabProFormData({
      quantity: '',
      materialType: '',
      processFlow: ''
    });
  };

  return (
    <div className='grid gap-6 md:grid-cols-2'>
      {/* PD Form Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Add PD Project (Demo)</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <Label htmlFor='pd-title'>Project Title *</Label>
            <Input
              id='pd-title'
              value={pdFormData.projectTitle}
              onChange={(e) =>
                setPdFormData({ ...pdFormData, projectTitle: e.target.value })
              }
              placeholder='Enter project title'
            />
          </div>

          <div>
            <Label htmlFor='pd-org'>Organization Name *</Label>
            <Input
              id='pd-org'
              value={pdFormData.organizationName}
              onChange={(e) =>
                setPdFormData({
                  ...pdFormData,
                  organizationName: e.target.value
                })
              }
              placeholder='Enter organization name'
            />
          </div>

          <div>
            <Label htmlFor='pd-duration'>Project Duration</Label>
            <Input
              id='pd-duration'
              value={pdFormData.projectDuration}
              onChange={(e) =>
                setPdFormData({
                  ...pdFormData,
                  projectDuration: e.target.value
                })
              }
              placeholder='e.g., 6 months'
            />
          </div>

          <Button onClick={handlePDSubmit} className='w-full'>
            Add PD Project
          </Button>
        </CardContent>
      </Card>

      {/* Fab Pro Form Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Add Fab & Mfg Order (Demo)</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <Label htmlFor='fp-material'>Material Type *</Label>
            <Input
              id='fp-material'
              value={fabProFormData.materialType}
              onChange={(e) =>
                setFabProFormData({
                  ...fabProFormData,
                  materialType: e.target.value
                })
              }
              placeholder='e.g., Aluminum, Steel'
            />
          </div>

          <div>
            <Label htmlFor='fp-process'>Process Flow *</Label>
            <Input
              id='fp-process'
              value={fabProFormData.processFlow}
              onChange={(e) =>
                setFabProFormData({
                  ...fabProFormData,
                  processFlow: e.target.value
                })
              }
              placeholder='e.g., CNC Machining'
            />
          </div>

          <div>
            <Label htmlFor='fp-quantity'>Quantity</Label>
            <Input
              id='fp-quantity'
              value={fabProFormData.quantity}
              onChange={(e) =>
                setFabProFormData({
                  ...fabProFormData,
                  quantity: e.target.value
                })
              }
              placeholder='e.g., 100 units'
            />
          </div>

          <Button onClick={handleFabProSubmit} className='w-full'>
            Add Fab & Mfg Order
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
