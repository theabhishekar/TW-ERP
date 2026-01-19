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
import {
  Loader2,
  Mail,
  UserPlus,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function SignUpViewPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    otp: ''
  });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          password: formData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      setEmail(formData.email);
      setStep(2);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          otp: formData.otp
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      router.push('/dashboard/user-dashboard');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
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
        Sign Up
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
                {step === 1 ? 'Create your account' : 'Verify your email'}
              </CardTitle>
              <CardDescription>
                {step === 1
                  ? 'Join the T-Works community and start building'
                  : `Enter the verification code sent to ${email}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert className='mb-4' variant='destructive'>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {step === 1 ? (
                <form onSubmit={handleSignup} className='space-y-4'>
                  <div className='grid grid-cols-2 gap-4'>
                    <div className='space-y-2'>
                      <Label htmlFor='firstName'>First name</Label>
                      <Input
                        id='firstName'
                        type='text'
                        required
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            firstName: e.target.value
                          }))
                        }
                        disabled={isLoading}
                        placeholder='John'
                        className='h-12'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='lastName'>Last name</Label>
                      <Input
                        id='lastName'
                        type='text'
                        required
                        value={formData.lastName}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            lastName: e.target.value
                          }))
                        }
                        disabled={isLoading}
                        placeholder='Doe'
                        className='h-12'
                      />
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email address</Label>
                    <Input
                      id='email'
                      type='email'
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value
                        }))
                      }
                      disabled={isLoading}
                      placeholder='john.doe@company.com'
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
                        value={formData.password}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            password: e.target.value
                          }))
                        }
                        disabled={isLoading}
                        placeholder='Enter a strong password'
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
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value
                          }))
                        }
                        disabled={isLoading}
                        placeholder='Confirm your password'
                        className='h-12 pr-10'
                      />
                      <button
                        type='button'
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700'
                      >
                        {showConfirmPassword ? (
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
                        Creating account...
                      </>
                    ) : (
                      <>
                        <UserPlus className='mr-2 h-4 w-4' />
                        Create account
                      </>
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerify} className='space-y-4'>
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
                      required
                      value={formData.otp}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          otp: e.target.value.replace(/\D/g, '')
                        }))
                      }
                      disabled={isLoading}
                      className='h-12 text-center text-lg tracking-widest'
                    />
                  </div>

                  <Button
                    type='submit'
                    className='h-12 w-full'
                    disabled={isLoading || formData.otp.length !== 6}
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

                  <Button
                    type='button'
                    variant='outline'
                    className='h-12 w-full'
                    onClick={() => setStep(1)}
                    disabled={isLoading}
                  >
                    ← Back to sign up
                  </Button>
                </form>
              )}

              <div className='mt-6 text-center'>
                <p className='text-white-600 text-sm'>
                  Already have an account?{' '}
                  <Link
                    href='/auth/sign-in'
                    className='text-white-600 hover:text-white-500 font-medium hover:underline'
                  >
                    Sign in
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
