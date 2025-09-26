import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  // Redirect based on user role
  switch (user.role) {
    case 'ADMIN':
      redirect('/admin/dashboard');
    case 'MANAGER':
      redirect('/admin/dashboard');
    case 'INTERNAL_USER':
      redirect('/internal/dashboard');
    case 'CLIENT':
      redirect('/dashboard/user-dashboard');
    default:
      redirect('/auth/sign-in');
  }
}
