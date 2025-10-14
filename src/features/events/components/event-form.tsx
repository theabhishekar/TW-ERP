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
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { showToast } from '@/lib/toast';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2, X } from 'lucide-react';
import { format } from 'date-fns';

const eventFormSchema = z.object({
  eventName: z.string().min(1, 'Event name is required'),
  testing: z.string().optional(),
  date: z.date(),
  time: z.string().min(1, 'Time is required'),
  template: z.string().optional(),
  tags: z.array(z.string()),
  limitRegistration: z.boolean(),
  registrationLimit: z.number().optional(),
  badgeDimension: z.string().optional(),
  badgeBackground: z.any().optional()
});

type EventFormValues = z.infer<typeof eventFormSchema>;

export default function EventForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [badgeFile, setBadgeFile] = useState<File | null>(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      eventName: '',
      testing: '',
      date: undefined,
      time: '',
      template: '',
      tags: [],
      limitRegistration: false,
      registrationLimit: undefined,
      badgeDimension: '',
      badgeBackground: undefined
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

  const tags = form.watch('tags');
  const limitRegistration = form.watch('limitRegistration');

  const handleAddTag = () => {
    if (tagInput.trim()) {
      const currentTags = form.getValues('tags');
      if (!currentTags.includes(tagInput.trim())) {
        form.setValue('tags', [...currentTags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = form.getValues('tags');
    form.setValue(
      'tags',
      currentTags.filter((tag) => tag !== tagToRemove)
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBadgeFile(e.target.files[0]);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const onSubmit = async (values: EventFormValues) => {
    setIsSubmitting(true);
    try {
      let badgeBackgroundBase64 = null;
      if (badgeFile) {
        badgeBackgroundBase64 = await convertFileToBase64(badgeFile);
      }

      const eventData = {
        ...values,
        badgeBackground: badgeBackgroundBase64,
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
    <Card className='mx-auto max-w-4xl'>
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

          {/* Testing */}
          <FormField
            control={form.control}
            name='testing'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Testing</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Enter testing information'
                    {...field}
                  />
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

          {/* Template */}
          <FormField
            control={form.control}
            name='template'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Template</FormLabel>
                <FormControl>
                  <Input placeholder='Enter template name' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Tags */}
          <FormField
            control={form.control}
            name='tags'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <div className='space-y-2'>
                    <div className='flex gap-2'>
                      <Input
                        placeholder='Add a tag'
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                      />
                      <Button
                        type='button'
                        onClick={handleAddTag}
                        variant='outline'
                      >
                        Add
                      </Button>
                    </div>
                    {tags.length > 0 && (
                      <div className='flex flex-wrap gap-2'>
                        {tags.map((tag, index) => (
                          <div
                            key={index}
                            className='bg-primary text-primary-foreground flex items-center gap-1 rounded-md px-2 py-1 text-sm'
                          >
                            {tag}
                            <button
                              type='button'
                              onClick={() => handleRemoveTag(tag)}
                              className='hover:text-primary-foreground/80'
                            >
                              <X className='h-3 w-3' />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Limit Registration */}
          <FormField
            control={form.control}
            name='limitRegistration'
            render={({ field }) => (
              <FormItem className='flex flex-row items-start space-y-0 space-x-3 rounded-md border p-4'>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className='space-y-1 leading-none'>
                  <FormLabel>Limit Registration</FormLabel>
                  <FormDescription>
                    Check this if you want to limit the number of registrations
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          {/* Registration Limit (Conditional) */}
          {limitRegistration && (
            <FormField
              control={form.control}
              name='registrationLimit'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registration Limit *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min='1'
                      placeholder='Enter maximum registrations'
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
          )}

          {/* Badge Dimension */}
          <FormField
            control={form.control}
            name='badgeDimension'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Badge Dimension</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g., 4x6 inches or 10x15 cm'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Specify the dimensions for event badges
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Badge Background */}
          <FormField
            control={form.control}
            name='badgeBackground'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Badge Background</FormLabel>
                <FormControl>
                  <div className='space-y-2'>
                    <Input
                      type='file'
                      accept='image/*'
                      onChange={handleFileChange}
                    />
                    {badgeFile && (
                      <p className='text-muted-foreground text-sm'>
                        Selected: {badgeFile.name}
                      </p>
                    )}
                  </div>
                </FormControl>
                <FormDescription>
                  Upload a background image for event badges
                </FormDescription>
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
  );
}
