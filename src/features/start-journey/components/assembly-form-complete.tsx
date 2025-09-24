'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle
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
import { useRouter } from 'next/navigation';

interface AssemblyItem {
  id: string;
  itemNo: string;
  categorySubAssembly: string;
  partNo: string;
  partName: string;
  partDescription: string;
  type: 'Manufactured' | 'Bought Out';
  processVendor: string;
}

interface AssemblyFormData {
  items: AssemblyItem[];
}

interface AssemblyFormProps {
  onBack: () => void;
  onSubmit: (data: AssemblyFormData) => void;
}

export default function AssemblyForm({ onBack, onSubmit }: AssemblyFormProps) {
  const router = useRouter();
  const [showAcknowledgment, setShowAcknowledgment] = useState(false);
  const [currentColumnStart, setCurrentColumnStart] = useState(0);
  const [formData, setFormData] = useState<AssemblyFormData>({
    items: [
      {
        id: '1',
        itemNo: 'V1-SA01',
        categorySubAssembly: '',
        partNo: '',
        partName: '',
        partDescription: '',
        type: 'Manufactured',
        processVendor: ''
      }
    ]
  });

  // Define column groups for horizontal scrolling
  const columnGroups = [
    {
      title: 'Basic Info',
      columns: ['#', 'itemNo', 'categorySubAssembly', 'partNo']
    },
    {
      title: 'Part Details',
      columns: ['partName', 'partDescription', 'type', 'processVendor']
    }
  ];

  const addNewRow = () => {
    const newItem: AssemblyItem = {
      id: Date.now().toString(),
      itemNo: `V1-SA${String(formData.items.length + 1).padStart(2, '0')}`,
      categorySubAssembly: '',
      partNo: '',
      partName: '',
      partDescription: '',
      type: 'Manufactured',
      processVendor: ''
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
      (item) => !item.partNo || !item.partName || !item.processVendor
    );

    if (hasEmptyFields) {
      alert(
        'Please fill in all required fields (Part No., Part Name, Process/Vendor)'
      );
      return;
    }

    setShowAcknowledgment(true);
  };

  const handleFinalSubmit = () => {
    setShowAcknowledgment(false);
    onSubmit(formData);
    router.push('/dashboard/user-dashboard');
  };

  const currentGroup = columnGroups[currentColumnStart];

  return (
    <div className='mx-auto max-w-full px-4 py-6'>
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
              <CardTitle>Assembly Components - {currentGroup.title}</CardTitle>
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
          <div className='overflow-hidden'>
            <div className='min-w-full'>
              {/* Table Header */}
              <div className='bg-muted/50 mb-4 grid grid-cols-5 gap-2 rounded-t-lg border-b p-2 pb-2'>
                {currentGroup.columns.map((column) => (
                  <div key={column} className='text-sm font-semibold'>
                    {column === '#' && '#'}
                    {column === 'itemNo' && 'Item No.'}
                    {column === 'categorySubAssembly' &&
                      'Category / Sub-Assembly'}
                    {column === 'partNo' && 'Part No.'}
                    {column === 'partName' && 'Part Name'}
                    {column === 'partDescription' &&
                      'Part Description/ Specifications'}
                    {column === 'type' && 'Type'}
                    {column === 'processVendor' && 'Process / Vendor'}
                  </div>
                ))}
                <div className='text-sm font-semibold'>Actions</div>
              </div>

              {/* Table Rows */}
              {formData.items.map((item, index) => (
                <div
                  key={item.id}
                  className='grid grid-cols-5 items-center gap-2 border-b border-gray-100 py-2'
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

                      {column === 'partNo' && (
                        <Input
                          value={item.partNo}
                          onChange={(e) =>
                            updateItem(item.id, 'partNo', e.target.value)
                          }
                          placeholder='BMGF V1 - P01'
                          className='text-sm'
                          required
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
                            updateItem(item.id, 'processVendor', e.target.value)
                          }
                          placeholder='CNC Milling'
                          className='text-sm'
                          required
                        />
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
              <div className='mt-4 flex justify-start'>
                <Button
                  variant='outline'
                  onClick={addNewRow}
                  className='flex items-center gap-2'
                >
                  <Plus className='h-4 w-4' />
                  Add Row
                </Button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className='mt-6 flex justify-end'>
            <Button onClick={handleSubmit} className='px-8'>
              Submit Assembly
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Acknowledgment Modal */}
      {showAcknowledgment && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
          <div className='mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-lg'>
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
    </div>
  );
}
