// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
      setStep(2);
    }
  }, [searchParams]);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (!response.ok) throw new Error('Failed to send OTP');
      setStep(2);
      setSuccess('OTP sent to your email');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error sending OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    // Skip verification step and go directly to password reset
    // The reset-password API will validate the OTP
    setError('');
    setStep(3);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password: newPassword })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to reset password');
      }
      setSuccess('Password reset successful');
      setTimeout(() => router.push('/auth/sign-in'), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error resetting password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='bg-muted relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r'>
        <div className='absolute inset-0 bg-zinc-900' />
        <div
          className='absolute inset-0 bg-cover bg-center bg-no-repeat opacity-100'
          style={{ backgroundImage: 'url(/assets/A7405214.jpg)' }}
        />
        <div className='relative z-20 flex items-center text-lg font-semibold text-black'>
          <img
            src='/assets/t-works-logo.svg'
            alt='T-WORKS Logo'
            className='ml-2 h-[75px] w-[75px]'
          />
          <img
            src='/assets/ts-logo.svg'
            alt='TS Logo'
            className='ml-2 h-[75px] w-[75px]'
          />
        </div>
        <div className='relative z-20 mt-auto'>
          <blockquote className='space-y-2'>
            <p className='text-lg'>
              &ldquo;Manufacturing Innovation Incubation Cell,
              <br />
              India&apos;s Largest Prototyping Center & <br />
              Manufacturing Knowledge Partner &rdquo;
            </p>
          </blockquote>
        </div>
      </div>
      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='flex w-full max-w-md flex-col items-center justify-center space-y-6'>
          <Card className='w-full border-0 shadow-xl'>
            <CardHeader className='text-center'>
              <CardTitle className='text-white-900 text-2xl font-bold'>
                {step === 1
                  ? 'Reset your password'
                  : step === 2
                    ? 'Verify your OTP for Password Reset'
                    : 'Set new password'}
              </CardTitle>
              <CardDescription>
                {step === 1
                  ? "Enter your email address and we'll send you a verification code"
                  : step === 2
                    ? `Enter the verification code sent to ${email}`
                    : 'Create a strong password for your account'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert className='mb-4' variant='destructive'>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert className='mb-4'>
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              {step === 1 && (
                <form onSubmit={handleSendOTP} className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email address</Label>
                    <Input
                      id='email'
                      type='email'
                      placeholder='your.email@company.com'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      className='h-12'
                    />
                  </div>
                  <Button
                    type='submit'
                    className='h-12 w-full'
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Sending code...
                      </>
                    ) : (
                      <>
                        <Mail className='mr-2 h-4 w-4' />
                        Send verification code
                      </>
                    )}
                  </Button>
                  <div className='text-center'>
                    <Link
                      href='/auth/sign-in'
                      className='text-sm font-medium text-gray-600 hover:text-gray-700 hover:underline'
                    >
                      ← Back to sign in
                    </Link>
                  </div>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={handleVerifyOTP} className='space-y-4'>
                  <div className='mb-4 text-center'>
                    <div className='mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
                      <Mail className='h-8 w-8 text-green-600' />
                    </div>
                    <p className='text-sm text-gray-600'>
                      We&apos;ve sent a verification code to your email address.
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='otp'>Verification code</Label>
                    <Input
                      id='otp'
                      type='text'
                      placeholder='Enter 6-digit code'
                      maxLength={6}
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ''))
                      }
                      required
                      disabled={isLoading}
                      className='h-12 text-center text-lg tracking-widest'
                    />
                  </div>

                  <Button
                    type='submit'
                    className='h-12 w-full'
                    disabled={isLoading || otp.length !== 6}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Verifying...
                      </>
                    ) : (
                      'Verify & continue'
                    )}
                  </Button>
                </form>
              )}

              {step === 3 && (
                <form onSubmit={handleResetPassword} className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='newPassword'>New Password</Label>
                    <div className='relative'>
                      <Input
                        id='newPassword'
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Enter a strong password'
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        className='h-12 pr-10'
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700'
                      >
                        {showPassword ? (
                          <EyeOff className='h-4 w-4' />
                        ) : (
                          <Eye className='h-4 w-4' />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='confirmPassword'>Confirm Password</Label>
                    <div className='relative'>
                      <Input
                        id='confirmPassword'
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Confirm your password'
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        className='h-12 pr-10'
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700'
                      >
                        {showPassword ? (
                          <EyeOff className='h-4 w-4' />
                        ) : (
                          <Eye className='h-4 w-4' />
                        )}
                      </button>
                    </div>
                  </div>
                  <Button
                    type='submit'
                    className='h-12 w-full'
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Resetting password...
                      </>
                    ) : (
                      'Reset password'
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
          <p className='text-muted-foreground px-8 text-center text-sm'>
            By clicking continue, you agree to our{' '}
            <a
              href='https://tworks.telangana.gov.in/terms-conditions'
              className='hover:text-primary underline underline-offset-4'
              target='_blank'
              rel='noopener noreferrer'
            >
              Terms & Conditions
            </a>{' '}
            and{' '}
            <a
              href='https://tworks.telangana.gov.in/privacy-policy'
              className='hover:text-primary underline underline-offset-4'
              target='_blank'
              rel='noopener noreferrer'
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
