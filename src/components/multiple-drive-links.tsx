// @ts-nocheck
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, Check, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MultipleDriveLinksProps {
  id: string;
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  description?: string;
  required?: boolean;
  className?: string;
  showError?: boolean;
}

export function MultipleDriveLinks({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter Google Drive link or any cloud storage link',
  description,
  required = false,
  className,
  showError = false
}: MultipleDriveLinksProps) {
  const [newLink, setNewLink] = useState('');
  const [error, setError] = useState<string>('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) return true; // Empty is valid if not required

    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleAddLink = (showErrors = true) => {
    const trimmedLink = newLink.trim();

    if (!trimmedLink) {
      if (showErrors) setError('Please enter a link');
      return false;
    }

    if (!validateUrl(trimmedLink)) {
      if (showErrors)
        setError(
          'Please enter a valid URL (must start with http:// or https://)'
        );
      return false;
    }

    // Check for duplicates
    if (value.includes(trimmedLink)) {
      if (showErrors) setError('This link has already been added');
      return false;
    }

    onChange([...value, trimmedLink]);
    setNewLink('');
    setError('');
    return true;
  };

  const handleRemoveLink = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove));
  };

  const handleCopy = async (link: string, index: number) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleOpenLink = (link: string) => {
    if (validateUrl(link)) {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddLink(true);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id} className='text-sm font-medium'>
        {label}
      </Label>

      {/* Existing links display */}
      {value.length > 0 && (
        <div className='space-y-2'>
          {value.map((link, index) => (
            <div
              key={index}
              className='flex items-center gap-2 rounded-md border p-3'
            >
              <div className='min-w-0 flex-1'>
                <p className='truncate text-sm font-medium' title={link}>
                  Link {index + 1}
                </p>
                <p
                  className='text-muted-foreground truncate text-xs'
                  title={link}
                >
                  {link}
                </p>
              </div>

              <div className='flex gap-1'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => handleCopy(link, index)}
                  className='px-2'
                  title='Copy link'
                >
                  {copiedIndex === index ? (
                    <Check className='h-4 w-4 text-green-500' />
                  ) : (
                    <Copy className='h-4 w-4' />
                  )}
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => handleOpenLink(link)}
                  className='px-2'
                  title='Open link in new tab'
                >
                  <ExternalLink className='h-4 w-4' />
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => handleRemoveLink(index)}
                  className='px-2 text-red-500 hover:text-red-700'
                  title='Remove link'
                >
                  <X className='h-4 w-4' />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add new link input */}
      <div className='space-y-2'>
        <Input
          id={id}
          type='url'
          value={newLink}
          onChange={(e) => {
            setNewLink(e.target.value);
            if (error) setError(''); // Clear error when user starts typing
          }}
          onKeyPress={handleKeyPress}
          onBlur={() => {
            // Auto-add link when user leaves the input field
            if (newLink.trim()) {
              handleAddLink(false); // Don't show errors on auto-add
            }
          }}
          placeholder={placeholder}
          className={cn(
            'transition-colors',
            error ? 'border-red-500 focus:border-red-500' : ''
          )}
        />
        {error && <p className='mt-1 text-sm text-red-500'>{error}</p>}
        {description && !error && (
          <p className='text-muted-foreground mt-1 text-sm'>{description}</p>
        )}

        <Button
          type='button'
          onClick={() => handleAddLink(true)}
          variant='outline'
          size='default'
          className='flex items-center gap-2'
        >
          <Plus className='h-4 w-4' />
          Add more files
        </Button>
      </div>

      {/* Show required error if needed */}
      {required && showError && value.length === 0 && (
        <p className='text-sm text-red-500'>At least one link is required</p>
      )}
    </div>
  );
}
