// @ts-nocheck
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const user = await getCurrentUser();

  if (!user) {
    return redirect('/auth/sign-in');
  }

  // Redirect to role-specific dashboard routes
  switch (user.role) {
    case 'ADMIN':
      return redirect('/admin/dashboard');
    case 'MANAGER':
      return redirect('/admin/dashboard');
    case 'INTERNAL_USER':
      return redirect('/internal/dashboard');
    case 'CLIENT':
      return redirect('/dashboard/user-dashboard');
    default:
      return redirect('/auth/sign-in');
  }
}
