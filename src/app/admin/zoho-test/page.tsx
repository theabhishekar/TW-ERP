// @ts-nocheck
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function ZohoTestPage() {
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/zoho/test-connection', {
        method: 'POST'
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to test connection');
      }
    } catch (err) {
      setError(
        'Network error: ' +
          (err instanceof Error ? err.message : 'Unknown error')
      );
    } finally {
      setTesting(false);
    }
  };

  const syncContact = async () => {
    setSyncing(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/zoho/sync-contact', {
        method: 'POST'
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to sync contact');
      }
    } catch (err) {
      setError(
        'Network error: ' +
          (err instanceof Error ? err.message : 'Unknown error')
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className='container mx-auto max-w-4xl p-6'>
      <h1 className='mb-6 text-3xl font-bold'>Zoho CRM Integration Test</h1>

      <div className='grid gap-6'>
        {/* Test Connection Card */}
        <Card>
          <CardHeader>
            <CardTitle>Test Connection</CardTitle>
            <CardDescription>
              Verify that your Zoho CRM credentials are configured correctly
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={testConnection} disabled={testing}>
              {testing && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              Test Zoho Connection
            </Button>
          </CardContent>
        </Card>

        {/* Sync Contact Card */}
        <Card>
          <CardHeader>
            <CardTitle>Sync Your Contact</CardTitle>
            <CardDescription>
              Manually sync your CRM intake data to Zoho CRM
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={syncContact}
              disabled={syncing}
              variant='secondary'
            >
              {syncing && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              Sync to Zoho CRM
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <Alert className='border-green-500 bg-green-50 dark:bg-green-950'>
            <CheckCircle2 className='h-4 w-4 text-green-600' />
            <AlertDescription className='text-green-800 dark:text-green-200'>
              <div className='mb-2 font-semibold'>Success!</div>
              <pre className='overflow-auto rounded bg-white p-3 text-xs dark:bg-gray-900'>
                {JSON.stringify(result, null, 2)}
              </pre>
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className='border-red-500 bg-red-50 dark:bg-red-950'>
            <XCircle className='h-4 w-4 text-red-600' />
            <AlertDescription className='text-red-800 dark:text-red-200'>
              <div className='mb-2 font-semibold'>Error</div>
              <p>{error}</p>
            </AlertDescription>
          </Alert>
        )}

        {/* Setup Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <h3 className='mb-2 font-semibold'>1. Get Zoho Credentials</h3>
              <p className='text-muted-foreground text-sm'>
                Go to{' '}
                <a
                  href='https://api-console.zoho.in/'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-blue-600 hover:underline'
                >
                  Zoho API Console
                </a>{' '}
                and create a Server-based Application
              </p>
            </div>

            <div>
              <h3 className='mb-2 font-semibold'>
                2. Update Environment Variables
              </h3>
              <p className='text-muted-foreground mb-2 text-sm'>
                Add these to your{' '}
                <code className='rounded bg-gray-100 px-1 dark:bg-gray-800'>
                  .env.local
                </code>{' '}
                file:
              </p>
              <pre className='overflow-auto rounded bg-gray-100 p-3 text-xs dark:bg-gray-900'>
                {`ZOHO_CLIENT_ID=your_client_id_here
ZOHO_CLIENT_SECRET=your_client_secret_here
ZOHO_REFRESH_TOKEN=1000.58819b8d4baffacc5e79b6536a879f38.919ee292999317a1bc2954dc0ea5a156
ZOHO_API_DOMAIN=https://www.zohoapis.in
ZOHO_ACCOUNTS_URL=https://accounts.zoho.in`}
              </pre>
            </div>

            <div>
              <h3 className='mb-2 font-semibold'>3. Restart Application</h3>
              <p className='text-muted-foreground text-sm'>
                After updating the environment variables, restart your Next.js
                application
              </p>
            </div>

            <div>
              <h3 className='mb-2 font-semibold'>4. Test</h3>
              <p className='text-muted-foreground text-sm'>
                Click the "Test Zoho Connection" button above to verify your
                setup
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Documentation Links */}
        <Card>
          <CardHeader>
            <CardTitle>Documentation</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <div>
              <a
                href='/ZOHO_SETUP_GUIDE.md'
                className='block text-blue-600 hover:underline'
              >
                📘 Quick Setup Guide
              </a>
            </div>
            <div>
              <a
                href='/ZOHO_CRM_INTEGRATION.md'
                className='block text-blue-600 hover:underline'
              >
                📚 Complete Integration Documentation
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
