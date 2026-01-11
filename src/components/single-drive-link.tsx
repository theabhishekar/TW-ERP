// @ts-nocheck
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SingleDriveLinkProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  description?: string;
  required?: boolean;
  className?: string;
}

export function SingleDriveLink({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter Google Drive link or any cloud storage link',
  description,
  required = false,
  className
}: SingleDriveLinkProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>('');

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) return true; // Empty is valid if not required

    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleInputChange = (inputValue: string) => {
    onChange(inputValue);

    if (inputValue.trim() && !validateUrl(inputValue)) {
      setError(
        'Please enter a valid URL (must start with http:// or https://)'
      );
    } else {
      setError('');
    }
  };

  const handleCopy = async () => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleOpenLink = () => {
    if (value && validateUrl(value)) {
      window.open(value, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id} className='text-sm font-medium'>
        {label} {required && <span className='text-red-500'>*</span>}
      </Label>

      <div className='flex gap-2'>
        <div className='flex-1'>
          <Input
            id={id}
            type='url'
            value={value}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={placeholder}
            className={cn(
              'placeholder:text-muted-foreground/50 transition-colors placeholder:italic',
              error ? 'border-red-500 focus:border-red-500' : ''
            )}
          />
          {error && <p className='mt-1 text-sm text-red-500'>{error}</p>}
          {description && !error && (
            <p className='text-muted-foreground mt-1 text-sm'>{description}</p>
          )}
        </div>

        {value && validateUrl(value) && (
          <div className='flex gap-1'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleCopy}
              className='px-2'
              title='Copy link'
            >
              {copied ? (
                <Check className='h-4 w-4 text-green-500' />
              ) : (
                <Copy className='h-4 w-4' />
              )}
            </Button>

            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleOpenLink}
              className='px-2'
              title='Open link in new tab'
            >
              <ExternalLink className='h-4 w-4' />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
