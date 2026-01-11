// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { ClientProjectsTable } from '@/components/internal/client-projects-table';

async function getClientProjects() {
  const projects = await db.project.findMany({
    where: {
      user: {
        role: 'CLIENT'
      }
    },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      },
      statusTransitions: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          changedBy: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return projects;
}

export default async function ClientProjectsPage() {
  try {
    await requireInternalRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const projects = await getClientProjects();

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold'>Client Projects</h1>
        <p className='text-muted-foreground'>
          View all projects created by clients
        </p>
      </div>

      <ClientProjectsTable projects={projects} />
    </div>
  );
}
