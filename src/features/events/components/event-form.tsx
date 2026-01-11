// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { showToast } from '@/lib/toast';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2, Plus, X } from 'lucide-react';
import { format } from 'date-fns';

const eventFormSchema = z.object({
  eventName: z.string().min(1, 'Event name is required'),
  facilitySpace: z.string().min(1, 'Facility space is required'),
  facilityItems: z
    .array(
      z.object({
        item: z.string().min(1, 'Item is required'),
        quantity: z.number().min(1, 'Quantity must be at least 1')
      })
    )
    .min(1, 'At least one facility item is required'),
  testing: z.string().optional(),
  numberOfAttendees: z.number().min(1, 'Number of attendees is required'),
  date: z.date({
    message: 'Date is required'
  }),
  time: z.string().min(1, 'Time is required')
});

type EventFormValues = z.infer<typeof eventFormSchema>;

const FACILITY_SPACES = ['Events Room', 'BMGF'];
const FACILITY_ITEM_OPTIONS = ['Chair', 'Table', 'Projector', 'Microphone'];

export default function EventForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [facilityItems, setFacilityItems] = useState<
    Array<{ item: string; quantity: number }>
  >([]);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      eventName: '',
      facilitySpace: '',
      facilityItems: [],
      testing: '',
      numberOfAttendees: undefined,
      date: undefined,
      time: ''
    }
  });

  // Check for date parameter in URL and pre-fill the form
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const dateParam = urlParams.get('date');

    if (dateParam) {
      try {
        const parsedDate = new Date(dateParam);
        if (!isNaN(parsedDate.getTime())) {
          form.setValue('date', parsedDate);
        }
      } catch (error) {
        console.error('Invalid date parameter:', error);
      }
    }
  }, [form]);

  const addFacilityItem = () => {
    const newItem = { item: '', quantity: 1 };
    setFacilityItems([...facilityItems, newItem]);
  };

  const removeFacilityItem = (index: number) => {
    const updated = facilityItems.filter((_, i) => i !== index);
    setFacilityItems(updated);
    form.setValue('facilityItems', updated);
  };

  const updateFacilityItem = (
    index: number,
    field: 'item' | 'quantity',
    value: string | number
  ) => {
    const updated = [...facilityItems];
    if (field === 'item') {
      updated[index].item = value as string;
    } else {
      updated[index].quantity = value as number;
    }
    setFacilityItems(updated);
    form.setValue('facilityItems', updated);
  };

  const onSubmit = async (values: EventFormValues) => {
    // Validate facility items
    if (!facilityItems || facilityItems.length === 0) {
      form.setError('facilityItems', {
        type: 'manual',
        message: 'At least one facility item is required'
      });
      return;
    }

    // Validate each facility item has an item selected
    for (let i = 0; i < facilityItems.length; i++) {
      if (!facilityItems[i].item || facilityItems[i].item.trim() === '') {
        showToast.error(`Please select an item for facility item #${i + 1}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const eventData = {
        ...values,
        facilityItems: facilityItems.length > 0 ? facilityItems : undefined,
        date: values.date.toISOString()
      };

      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(eventData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create event');
      }

      const result = await response.json();
      showToast.success('Event created successfully!');
      router.push('/dashboard/user-dashboard');
    } catch (error) {
      console.error('Error creating event:', error);
      showToast.error(
        error instanceof Error ? error.message : 'Failed to create event'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Create New Event</CardTitle>
        </CardHeader>
        <CardContent>
          <Form
            form={form}
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6'
          >
            {/* Event Name */}
            <FormField
              control={form.control}
              name='eventName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name *</FormLabel>
                  <FormControl>
                    <Input placeholder='Enter event name' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date and Time Row */}
            <div className='grid gap-4 md:grid-cols-2'>
              {/* Date */}
              <FormField
                control={form.control}
                name='date'
                render={({ field }) => (
                  <FormItem className='flex flex-col'>
                    <FormLabel>Date *</FormLabel>
                    <Popover
                      open={datePickerOpen}
                      onOpenChange={setDatePickerOpen}
                    >
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0' align='start'>
                        <Calendar
                          mode='single'
                          selected={field.value}
                          onSelect={(date) => {
                            field.onChange(date);
                            setDatePickerOpen(false);
                          }}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0, 0, 0, 0))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Time */}
              <FormField
                control={form.control}
                name='time'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time *</FormLabel>
                    <FormControl>
                      <Input type='time' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Facility Space */}
            <FormField
              control={form.control}
              name='facilitySpace'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facility Space *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select facility space' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {FACILITY_SPACES.map((space: any) => (
                        <SelectItem key={space} value={space}>
                          {space}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Facility Items */}
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <FormLabel>Facility Items *</FormLabel>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={addFacilityItem}
                >
                  <Plus className='mr-2 h-4 w-4' />
                  Add Item
                </Button>
              </div>

              {facilityItems.map((item, index) => (
                <div key={index} className='flex gap-2'>
                  <Select
                    value={item.item}
                    onValueChange={(value) =>
                      updateFacilityItem(index, 'item', value)
                    }
                  >
                    <SelectTrigger className='flex-1'>
                      <SelectValue placeholder='Select item' />
                    </SelectTrigger>
                    <SelectContent>
                      {FACILITY_ITEM_OPTIONS.map((option: any) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    type='number'
                    min='1'
                    placeholder='Qty'
                    className='w-24'
                    value={item.quantity}
                    onChange={(e) =>
                      updateFacilityItem(
                        index,
                        'quantity',
                        parseInt(e.target.value) || 1
                      )
                    }
                  />

                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => removeFacilityItem(index)}
                  >
                    <X className='h-4 w-4' />
                  </Button>
                </div>
              ))}

              {facilityItems.length === 0 && (
                <p className='text-muted-foreground text-sm'>
                  No facility items added yet
                </p>
              )}

              {form.formState.errors.facilityItems && (
                <p className='text-destructive text-sm font-medium'>
                  {form.formState.errors.facilityItems.message}
                </p>
              )}
            </div>

            {/* Additional Requirements */}
            <FormField
              control={form.control}
              name='testing'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Requirements (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter additional requirements'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Number of Attendees */}
            <FormField
              control={form.control}
              name='numberOfAttendees'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>No. of Attendees *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min='1'
                      placeholder='Enter number of attendees'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value ? parseInt(value, 10) : undefined);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <div className='flex justify-end gap-4'>
              <Button
                type='button'
                variant='outline'
                onClick={() => router.push('/dashboard/user-dashboard')}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Creating Event...
                  </>
                ) : (
                  'Create Event'
                )}
              </Button>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
