// @ts-nocheck
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect, notFound } from 'next/navigation';
import { UserEditForm } from '@/components/admin/user-edit-form';

async function getUserData(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      crmIntake: true
    }
  });

  return user;
}

interface UserEditPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function UserEditPage({ params }: UserEditPageProps) {
  try {
    await requireRole('ADMIN');
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const { userId } = await params;
  const userData = await getUserData(userId);

  if (!userData) {
    notFound();
  }

  return (
    <div className='container mx-auto px-4 py-10'>
      <UserEditForm user={userData} />
    </div>
  );
}
