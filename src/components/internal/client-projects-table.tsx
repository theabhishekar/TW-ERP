'use client';

import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, Search } from 'lucide-react';
import FormViewModal from '@/components/modal/form-view-modal';

interface Project {
  id: string;
  projectNumber: string;
  title: string;
  status: string;
  createdAt: Date;
  serviceType: string;
  formData: any;
  user: {
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
  statusTransitions: {
    toStatus: string;
    createdAt: Date;
    changedBy: {
      firstName: string | null;
      lastName: string | null;
    };
  }[];
}

interface ClientProjectsTableProps {
  projects: Project[];
}

export function ClientProjectsTable({ projects }: ClientProjectsTableProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isFormViewOpen, setIsFormViewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProjects = useMemo(() => {
    if (!searchTerm) return projects;

    return projects.filter((project) => {
      const customerName =
        project.user.firstName && project.user.lastName
          ? `${project.user.firstName} ${project.user.lastName}`
          : project.user.email;

      const searchLower = searchTerm.toLowerCase();

      return (
        project.projectNumber.toLowerCase().includes(searchLower) ||
        project.title.toLowerCase().includes(searchLower) ||
        customerName.toLowerCase().includes(searchLower) ||
        project.status.toLowerCase().includes(searchLower)
      );
    });
  }, [projects, searchTerm]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return { label: 'Draft', color: 'bg-gray-100 text-gray-800' };
      case 'SUBMITTED':
        return { label: 'RFQ Submitted', color: 'bg-blue-100 text-blue-800' };
      case 'IN_REVIEW':
        return {
          label: 'Quote Submitted',
          color: 'bg-purple-100 text-purple-800'
        };
      case 'APPROVED':
        return {
          label: 'Payment Pending',
          color: 'bg-orange-100 text-orange-800'
        };
      case 'IN_PROGRESS':
        return { label: 'Fabrication', color: 'bg-yellow-100 text-yellow-800' };
      case 'COMPLETED':
        return { label: 'Complete', color: 'bg-green-100 text-green-800' };
      case 'CANCELLED':
        return { label: 'Closed', color: 'bg-red-100 text-red-800' };
      default:
        return {
          label: status.replace('_', ' '),
          color: 'bg-gray-100 text-gray-800'
        };
    }
  };

  const handleFormView = (project: Project) => {
    setSelectedProject(project);
    setIsFormViewOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>
              All Client Projects ({filteredProjects.length})
            </CardTitle>
            <div className='relative w-64'>
              <Search className='text-muted-foreground absolute top-2.5 left-2 h-4 w-4' />
              <Input
                placeholder='Search projects...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-8'
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project ID</TableHead>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Form View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className='font-medium'>
                      {project.projectNumber}
                    </TableCell>
                    <TableCell>{project.title}</TableCell>
                    <TableCell>
                      {project.user.firstName && project.user.lastName
                        ? `${project.user.firstName} ${project.user.lastName}`
                        : project.user.email}
                    </TableCell>
                    <TableCell>
                      {new Date(project.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit'
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant='outline'
                        className={
                          getStatusInfo(
                            project.statusTransitions.length > 0
                              ? project.statusTransitions[0].toStatus
                              : project.status
                          ).color
                        }
                      >
                        {
                          getStatusInfo(
                            project.statusTransitions.length > 0
                              ? project.statusTransitions[0].toStatus
                              : project.status
                          ).label
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleFormView(project)}
                      >
                        <Eye className='h-4 w-4' />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {selectedProject && (
        <FormViewModal
          isOpen={isFormViewOpen}
          onClose={() => {
            setIsFormViewOpen(false);
            setSelectedProject(null);
          }}
          data={{
            id: selectedProject.id,
            projectId: selectedProject.projectNumber,
            projectName: selectedProject.title,
            customerName:
              selectedProject.user.firstName && selectedProject.user.lastName
                ? `${selectedProject.user.firstName} ${selectedProject.user.lastName}`
                : selectedProject.user.email,
            startDate: selectedProject.createdAt.toISOString().split('T')[0],
            status: selectedProject.status.replace('_', ' '),
            ...selectedProject.formData
          }}
          type={
            selectedProject.serviceType === 'FABRICATION_PROTOTYPING'
              ? 'FAB_PRO'
              : 'PD'
          }
        />
      )}
    </>
  );
}
