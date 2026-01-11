// @ts-nocheck
import { Button } from '@/components/ui/button';
import { Github } from 'lucide-react';

export default function GithubSignInButton() {
  const handleGithubSignIn = () => {
    // TODO: Implement GitHub OAuth sign-in
    console.log('GitHub sign-in not implemented yet');
  };

  return (
    <Button
      variant='outline'
      className='w-full'
      onClick={handleGithubSignIn}
      type='button'
    >
      <Github className='mr-2 h-4 w-4' />
      Continue with GitHub
    </Button>
  );
}
