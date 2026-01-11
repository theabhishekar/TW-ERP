// @ts-nocheck
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PDProject, FabProOrder } from '@/types/dashboard';
import {
  IdeationFormView,
  POCFormView,
  ProductionReadyFormView,
  ValidationFormView,
  FabProOrderView,
  AssemblyFormView
} from '@/features/user-dashboard/components/form-views';

interface FormViewPageProps {
  data: PDProject | FabProOrder;
  type: 'PD' | 'FAB_PRO';
}

export function FormViewPage({ data, type }: FormViewPageProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleBack = () => {
    setIsNavigating(true);
    // If this is a fab-pro order view, assume it came from client records
    if (type === 'FAB_PRO') {
      router.push('/admin/client-records');
    } else {
      router.back();
    }
  };

  // Determine form type based on available data properties or explicit form type
  const getFormType = (projectData: PDProject) => {
    const data = projectData as any;

    // Check for explicit form type field if it exists
    if (data.formType) {
      return data.formType;
    }

    // Infer from data structure by checking for unique fields
    if (data.items && Array.isArray(data.items)) return 'assembly'; // Assembly BOM form
    if (data.valueProposition || data.threeFunctions || data.coreFeatures)
      return 'ideation';
    if (data.hasPrototype || data.testingNeeds || data.performanceBenchmarks)
      return 'poc';
    if (
      data.supportAreas ||
      data.productionType ||
      data.manufacturingLimitations
    )
      return 'production-ready';
    if (
      data.hasValidatedMVP ||
      data.servicesRequired ||
      data.expectedDeliverables
    )
      return 'validation';

    // Default fallback - show ideation form structure with available data
    return 'ideation';
  };

  const renderFormView = () => {
    if (type === 'FAB_PRO') {
      // Handle FAB_PRO orders - but check if it's actually an assembly order
      const order = data as FabProOrder;
      const orderData = {
        ...order,
        ...(order as any) // Include any additional form data stored in the order object
      };

      // Check if this is an assembly order by looking for assembly-specific data
      const isAssemblyOrder =
        ((orderData as any).items && Array.isArray((orderData as any).items)) ||
        (order.orderName &&
          order.orderName.toLowerCase().includes('assembly')) ||
        (order.orderName && order.orderName.toLowerCase().includes('bom'));

      if (isAssemblyOrder) {
        // This is an assembly order, show AssemblyFormView
        return (
          <AssemblyFormView
            orderData={{
              orderId: order.id || '',
              orderName: order.orderName || 'Assembly BOM Order',
              customerName: order.customerName || '',
              startDate: order.startDate || '',
              dueDate: order.dueDate || '',
              status: order.status || 'RFQ Submitted',
              items: (orderData as any).items || [],
              disclaimerAgreed: (orderData as any).disclaimerAgreed || false,
              projectTitle: order.orderName || '',
              briefDescription: (orderData as any).briefDescription || '',
              contactName: (orderData as any).contactName || '',
              contactEmail: (orderData as any).contactEmail || '',
              contactPhone: (orderData as any).contactPhone || '',
              organizationName:
                (orderData as any).organizationName || order.customerName || '',
              selectedFiles: (orderData as any).selectedFiles || {},
              additionalNotes: (orderData as any).additionalNotes || '',
              urgencyLevel: (orderData as any).urgencyLevel || '',
              submittedByInternal:
                (orderData as any).submittedByInternal || false,
              submittedByInternalUserId:
                (orderData as any).submittedByInternalUserId || '',
              submittedByInternalUserName:
                (orderData as any).submittedByInternalUserName || '',
              submittedAt:
                (orderData as any).submittedAt || order.startDate || ''
            }}
          />
        );
      }

      // Regular FAB_PRO order
      return <FabProOrderView orderData={orderData} />;
    }

    const project = data as PDProject;
    const formType = getFormType(project);

    // Transform project data to form data structure
    // Cast to any to access extended form data properties
    const projectData = project as any;

    const baseFormData = {
      projectTitle: project.projectName || projectData.projectTitle || '',
      briefOverview: project.briefOverview || projectData.briefOverview || '',
      applicationUseCase:
        project.applicationUseCase || projectData.applicationUseCase || '',
      organizationName:
        project.organizationName ||
        projectData.organizationName ||
        project.customerName ||
        '',
      teamMembers: project.teamMembers || projectData.teamMembers || '',
      experience: projectData.experience || '',
      isPartOfLargerProject: projectData.isPartOfLargerProject || '',
      projectDuration:
        project.projectDuration || projectData.projectDuration || '',
      projectDomain: projectData.projectDomain || '',
      technicalChallenges: projectData.technicalChallenges || '',
      parallelProducts: projectData.parallelProducts || '',
      backgroundWork: projectData.backgroundWork || '',
      fundingSource: projectData.fundingSource || '',
      otherFunding: projectData.otherFunding || '',
      driveLink: project.driveLink || projectData.driveLink || '',
      agreeToDisclaimer: projectData.agreeToDisclaimer || false
    };

    // Debug: Log project data to see what's available
    console.log('Project data debug:', {
      selectedFile: projectData.selectedFile,
      allKeys: Object.keys(projectData),
      hasFileData: !!projectData.selectedFile,
      fullProjectData: projectData
    });

    // Check if this is a newly submitted project with file data
    const hasStoredFileData =
      projectData.selectedFile && projectData.selectedFile.data;
    console.log('Has stored file data:', hasStoredFileData);

    switch (formType) {
      case 'ideation':
        console.log('Ideation form - selectedFile:', projectData.selectedFile);
        return (
          <IdeationFormView
            formData={{
              ...baseFormData,
              valueProposition: projectData.valueProposition || '',
              threeFunctions: projectData.threeFunctions || '',
              coreFeatures: projectData.coreFeatures || ''
            }}
            projectId={project.id}
          />
        );

      case 'poc':
        return (
          <POCFormView
            formData={{
              ...baseFormData,
              hasPrototype: projectData.hasPrototype || '',
              otherPrototype: projectData.otherPrototype || '',
              intendedUsers: projectData.intendedUsers || '',
              testingNeeds: projectData.testingNeeds || [],
              otherTesting: projectData.otherTesting || '',
              testingUsage: projectData.testingUsage || '',
              performanceBenchmarks: projectData.performanceBenchmarks || '',
              featuresList: projectData.featuresList || '',
              driveLinks: projectData.driveLinks || {}
            }}
            projectId={project.id}
          />
        );

      case 'production-ready':
        return (
          <ProductionReadyFormView
            formData={{
              ...baseFormData,
              supportAreas: projectData.supportAreas || [],
              supportAreasOther: projectData.supportAreasOther || '',
              productionType: projectData.productionType || '',
              manufacturingLimitations:
                projectData.manufacturingLimitations || '',
              materialLimitations: projectData.materialLimitations || '',
              hasExistingSuppliers: projectData.hasExistingSuppliers || '',
              needsQualityControl: projectData.needsQualityControl || '',
              certificationStandards: projectData.certificationStandards || '',
              requiresEnvironmentalTesting:
                projectData.requiresEnvironmentalTesting || '',
              driveLinks: projectData.driveLinks || {}
            }}
            projectId={project.id}
          />
        );

      case 'validation':
        return (
          <ValidationFormView
            formData={{
              ...baseFormData,
              hasValidatedMVP: projectData.hasValidatedMVP || '',
              validatedMVPOther: projectData.validatedMVPOther || '',
              servicesRequired: projectData.servicesRequired || '',
              servicesRequiredOther: projectData.servicesRequiredOther || '',
              expectedDeliverables: projectData.expectedDeliverables || '',
              hasConductedTrials: projectData.hasConductedTrials || '',
              trialsOther: projectData.trialsOther || '',
              feedbackResults: projectData.feedbackResults || '',
              aimingMassProduction: projectData.aimingMassProduction || '',
              firstBatchVolume: projectData.firstBatchVolume || '',
              yearlyProductionVolume: projectData.yearlyProductionVolume || '',
              requirePackaging: projectData.requirePackaging || '',
              ongoingSupport: projectData.ongoingSupport || '',
              driveLinks: projectData.driveLinks || {}
            }}
            projectId={project.id}
          />
        );

      case 'assembly':
        return (
          <AssemblyFormView
            orderData={{
              orderId: (project as any).orderId || project.id || '',
              orderName: project.projectName || 'Assembly BOM Order',
              customerName:
                project.customerName || projectData.organizationName || '',
              startDate: project.startDate || '',
              dueDate: project.dueDate || '',
              status: project.status || 'RFQ Submitted',
              items: projectData.items || [],
              disclaimerAgreed: projectData.disclaimerAgreed || false,
              projectTitle:
                project.projectName || projectData.projectTitle || '',
              briefDescription:
                project.briefOverview || projectData.briefDescription || '',
              contactName: projectData.contactName || '',
              contactEmail: projectData.contactEmail || '',
              contactPhone: projectData.contactPhone || '',
              organizationName:
                projectData.organizationName || project.customerName || '',
              selectedFiles: projectData.selectedFiles || {},
              additionalNotes: projectData.additionalNotes || '',
              urgencyLevel: projectData.urgencyLevel || '',
              submittedByInternal: projectData.submittedByInternal || false,
              submittedByInternalUserId:
                projectData.submittedByInternalUserId || '',
              submittedByInternalUserName:
                projectData.submittedByInternalUserName || '',
              submittedAt: projectData.submittedAt || project.startDate || ''
            }}
          />
        );

      default:
        return (
          <div className='p-6 text-center'>
            <h3 className='text-lg font-medium'>Form View</h3>
            <p className='text-muted-foreground mt-2'>
              Unable to determine form type for this project.
            </p>
          </div>
        );
    }
  };

  return (
    <div className='container mx-auto max-w-6xl px-4 py-6'>
      {/* Header */}
      <div className='mb-6'>
        <div className='mb-4 flex items-center gap-3'>
          <Button
            variant='outline'
            size='sm'
            onClick={handleBack}
            disabled={isNavigating}
            className='flex items-center justify-center p-2'
          >
            {isNavigating ? (
              <div className='h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600' />
            ) : (
              <ArrowLeft className='h-4 w-4' />
            )}
          </Button>
          <div>
            <h1 className='text-2xl font-bold'>Form View</h1>
            <p className='text-muted-foreground'>
              Detailed view of submitted form data
            </p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className='space-y-6'>{renderFormView()}</div>
    </div>
  );
}
