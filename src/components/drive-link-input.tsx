// @ts-nocheck
'use client';

import { IconLink, IconX } from '@tabler/icons-react';
import * as React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface DriveLinkInputProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value?: string[];
  onValueChange?: React.Dispatch<React.SetStateAction<string[]>>;
  placeholder?: string;
  disabled?: boolean;
}

export function DriveLinkInput({
  value = [],
  onValueChange,
  placeholder = 'Paste Google Drive, Dropbox, or OneDrive link...',
  disabled = false,
  className,
  ...props
}: DriveLinkInputProps) {
  const [inputValue, setInputValue] = React.useState('');

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const addLink = () => {
    if (!inputValue.trim()) return;

    if (!isValidUrl(inputValue)) {
      toast.error('Please enter a valid URL');
      return;
    }

    if (value.includes(inputValue)) {
      toast.error('This link has already been added');
      return;
    }

    onValueChange?.([...value, inputValue]);
    setInputValue('');
    toast.success('Drive link added');
  };

  const removeLink = (index: number) => {
    const newLinks = value.filter((_, i) => i !== index);
    onValueChange?.(newLinks);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addLink();
    }
  };

  return (
    <div className={cn('space-y-4', className)} {...props}>
      <div className='flex gap-2'>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          className='flex-1'
        />
        <Button
          type='button'
          onClick={addLink}
          disabled={disabled || !inputValue.trim()}
          size='sm'
        >
          <IconLink className='size-4' />
          Add
        </Button>
      </div>

      {value.length > 0 && (
        <div className='space-y-2'>
          {value.map((link, index) => (
            <div
              key={index}
              className='flex items-center gap-2 rounded-md border p-2'
            >
              <IconLink className='text-muted-foreground size-4' />
              <span className='flex-1 truncate text-sm'>{link}</span>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={() => removeLink(index)}
                disabled={disabled}
              >
                <IconX className='size-4' />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
