// @ts-nocheck
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Link } from 'lucide-react';

interface FileUploadWithDriveLinkProps {
  id: string;
  label: string;
  accept?: string;
  required?: boolean;
  maxSize?: number;
  file: File | null;
  driveLink: string;
  onFileChange: (file: File | null) => void;
  onDriveLinkChange: (link: string) => void;
  description?: string;
}

export function FileUploadWithDriveLink({
  id,
  label,
  accept = '.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png',
  required = false,
  maxSize = 500 * 1024 * 1024, // Increased to 500MB
  file,
  driveLink,
  onFileChange,
  onDriveLinkChange,
  description
}: FileUploadWithDriveLinkProps) {
  const [showDriveLink, setShowDriveLink] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > maxSize) {
        alert(
          `File size exceeds ${formatBytes(maxSize)} limit. Please use the drive link option below.`
        );
        setShowDriveLink(true);
        onFileChange(null);
        event.target.value = '';
      } else {
        onFileChange(selectedFile);
        setShowDriveLink(false);
      }
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className='space-y-2'>
      <Label htmlFor={id}>
        {label} {required && '*'}
      </Label>

      {!showDriveLink ? (
        <div className='flex items-center space-x-2'>
          <Input
            id={id}
            type='file'
            onChange={handleFileChange}
            accept={accept}
            className='hidden'
            required={required && !driveLink}
          />
          <Button
            type='button'
            variant='outline'
            onClick={() => document.getElementById(id)?.click()}
            className='flex items-center space-x-2'
          >
            <Upload className='h-4 w-4' />
            <span>Upload File</span>
          </Button>
          {file && (
            <span className='text-muted-foreground text-sm'>
              {file.name} ({formatBytes(file.size)})
            </span>
          )}
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setShowDriveLink(true)}
            className='flex items-center space-x-1'
          >
            <Link className='h-4 w-4' />
            <span>Use Drive Link</span>
          </Button>
        </div>
      ) : (
        <div className='space-y-2'>
          <div className='rounded-lg border border-yellow-200 bg-yellow-50 p-3'>
            <p className='text-sm text-yellow-800'>
              File size exceeds {formatBytes(maxSize)} limit. Please provide a
              Google Drive, Dropbox, or OneDrive link instead.
            </p>
          </div>
          <div className='flex items-center space-x-2'>
            <Input
              value={driveLink}
              onChange={(e) => onDriveLinkChange(e.target.value)}
              placeholder='Paste Google Drive, Dropbox, or OneDrive link...'
              required={required && !file}
            />
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setShowDriveLink(false);
                onDriveLinkChange('');
              }}
              className='flex items-center space-x-1'
            >
              <Upload className='h-4 w-4' />
              <span>Upload File</span>
            </Button>
          </div>
        </div>
      )}

      {description && (
        <p className='text-muted-foreground text-xs'>{description}</p>
      )}
    </div>
  );
}
