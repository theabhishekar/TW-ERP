// @ts-nocheck
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

export default function SignInViewPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'Please verify your email first') {
          // Send OTP and switch to OTP verification step
          await handleSendOTP();
          return;
        }
        throw new Error(data.error || 'Login failed');
      }

      // Use window.location to ensure cookies are sent with navigation
      if (data.user.role === 'ADMIN') {
        window.location.href = '/dashboard';
      } else if (data.user.role === 'MANAGER') {
        window.location.href = '/dashboard';
      } else if (data.user.role === 'INTERNAL_USER') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = async () => {
    try {
      const response = await fetch('/api/auth/send-login-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }

      setStep('otp');
      setError('');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'OTP verification failed');
      }

      // Use window.location to ensure cookies are sent with navigation
      if (data.user.role === 'ADMIN') {
        window.location.href = '/dashboard';
      } else if (data.user.role === 'MANAGER') {
        window.location.href = '/dashboard';
      } else if (data.user.role === 'INTERNAL_USER') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setStep('login');
    setOtp('');
    setError('');
  };
  return (
    <div className='relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <Link
        href='/examples/authentication'
        className={cn(
          buttonVariants({ variant: 'ghost' }),
          'absolute top-4 right-4 hidden md:top-8 md:right-8'
        )}
      >
        Login
      </Link>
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
          {/* T-WORKS */}
        </div>
        <div className='relative z-20 mt-auto'>
          <blockquote className='space-y-2'>
            <p className='text-lg'>
              &ldquo;Manufacturing Innovation Incubation Cell,
              <br />
              India&apos;s Largest Prototyping Center & <br />
              Manufacturing Knowledge Partner &rdquo;
            </p>
            {/* <footer className='text-sm'>T-WORKS FOUNDATION</footer> */}
          </blockquote>
        </div>
      </div>
      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='flex w-full max-w-md flex-col items-center justify-center space-y-6'>
          {/* github link  */}
          <Link
            className={cn('group inline-flex hover:text-yellow-200')}
            target='_blank'
            href={'https://github.com/T-Works-Foundation/'}
          >
            <div className='flex items-center'>
              {/* <GitHubLogoIcon className='size-4' />
              <span className='ml-1 inline'>Star on GitHub</span>{' '} */}
            </div>
            {/* <div className='ml-2 flex items-center gap-1 text-sm md:flex'>
              <IconStar
                className='size-4 text-gray-500 transition-all duration-300 group-hover:text-yellow-300'
                fill='currentColor'
              />
              <span className='font-display font-medium'>{stars}</span>
            </div> */}
          </Link>
          <Card className='w-full border-0 shadow-xl'>
            <CardHeader className='text-center'>
              <CardTitle className='text-white-900 text-2xl font-bold'>
                {step === 'login' ? 'Welcome' : 'Verify your email'}
              </CardTitle>
              <CardDescription>
                {step === 'login'
                  ? 'Enter your email and password to sign in'
                  : 'We sent a verification code to your email address'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert className='mb-4' variant='destructive'>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {step === 'login' ? (
                <form onSubmit={handleLogin} className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email address</Label>
                    <Input
                      id='email'
                      type='email'
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      placeholder='your.email@company.com'
                      className='h-12'
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='password'>Password</Label>
                    <div className='relative'>
                      <Input
                        id='password'
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        placeholder='Enter your password'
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
                        Signing in...
                      </>
                    ) : (
                      'Sign in to T-Works'
                    )}
                  </Button>

                  <div className='text-center'>
                    <Link
                      href='/auth/forgot-password'
                      className='text-sm text-gray-600 underline hover:text-gray-800'
                    >
                      Forgot your password?
                    </Link>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className='space-y-4'>
                  <div className='mb-4 text-center'>
                    <Mail className='mx-auto h-12 w-12 text-gray-400' />
                    <p className='mt-2 text-sm text-gray-600'>
                      We've sent a verification code to <strong>{email}</strong>
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='otp'>Verification code</Label>
                    <Input
                      id='otp'
                      type='text'
                      placeholder='Enter 6-digit code'
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ''))
                      }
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
                      'Verify and Sign In'
                    )}
                  </Button>

                  <Button
                    type='button'
                    variant='outline'
                    className='h-12 w-full'
                    onClick={handleBackToLogin}
                    disabled={isLoading}
                  >
                    <ArrowLeft className='mr-2 h-4 w-4' />
                    Back to login
                  </Button>

                  <div className='text-center'>
                    <button
                      type='button'
                      className='text-sm text-gray-600 underline hover:text-gray-800'
                      onClick={handleSendOTP}
                      disabled={isLoading}
                    >
                      Didn't receive the code? Resend
                    </button>
                  </div>
                </form>
              )}

              <div className='mt-6 text-center'>
                <p className='text-white-600 text-sm'>
                  Don&apos;t have an account?{' '}
                  <Link
                    href='/auth/sign-up'
                    className='text-white-600 hover:text-white-500 font-medium hover:underline'
                  >
                    Create account
                  </Link>
                </p>
              </div>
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
