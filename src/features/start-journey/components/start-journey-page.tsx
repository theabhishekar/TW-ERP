// @ts-nocheck
'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useFormIntegration } from '../../user-dashboard/utils/form-integration';
import { useCurrentUser } from '@/hooks/use-current-user';
import CRMIntakeModal from '@/components/modal/crm-intake-modal';
import { showToast } from '@/lib/toast';
import IdeationForm from './ideation-form';
import POCForm from './poc-form';
import FabProForm from './fab-pro-form';
import ValidationForm from './validation-form';
import ProductionReadyForm from './production-ready-form';
import AssemblyFormWithPopup from './assembly-form-with-popup';

type JourneyType = 'PD' | 'FAB_PRO' | null;
type PDStageType =
  | 'idea_concept'
  | 'validated_poc'
  | 'validated_mvp'
  | 'production_ready'
  | null;

type FabProType = 'part' | 'assembly' | null;

// File conversion utilities
const convertFileToBase64 = (
  file: File
): Promise<{ name: string; size: number; type: string; data: string }> => {
  console.log('🔄 Converting file to base64:', {
    name: file.name,
    size: file.size,
    type: file.type
  });

  // Validate that file is actually a File object
  if (!(file instanceof File)) {
    console.error('❌ Invalid file object:', file);
    return Promise.reject(new Error('Parameter is not a valid File object'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = {
        name: file.name,
        size: file.size,
        type: file.type,
        data: base64
      };
      console.log('✅ File conversion successful:', {
        name: result.name,
        size: result.size,
        dataLength: result.data.length
      });
      resolve(result);
    };
    reader.onerror = (error) => {
      console.error('❌ File conversion failed:', error);
      reject(error);
    };
  });
};

const convertMultipleFilesToBase64 = async (files: {
  [key: string]: File | null;
}) => {
  const result: { [key: string]: any } = {};
  for (const [key, file] of Object.entries(files)) {
    if (file) {
      result[key] = await convertFileToBase64(file);
    }
  }
  return result;
};

export default function StartJourneyPage() {
  const { submitPDProject, submitFabProOrder } = useFormIntegration();
  const { user, loading: userLoading } = useCurrentUser();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Only check CRM intake for CLIENT users
  const shouldCheckCRM = user?.role === 'CLIENT';

  // Use CRM intake data directly from user object instead of separate API call
  const crmIntake = user?.crmIntake || null;
  const isCRMIntakeComplete = shouldCheckCRM ? crmIntake !== null : true;
  const isLoading = userLoading; // Use user loading state

  // Debug logging
  console.log('Start Journey Debug:');
  console.log('- User loading:', userLoading);
  console.log('- User:', user);
  console.log('- Should check CRM:', shouldCheckCRM);
  console.log('- CRM intake loading:', isLoading);
  console.log('- CRM intake complete:', isCRMIntakeComplete);
  console.log('- CRM intake data:', crmIntake);

  const [selectedJourney, setSelectedJourney] = useState<JourneyType>(null);

  // Handle URL parameters to auto-select journey type
  useEffect(() => {
    const type = searchParams.get('type');
    const stage = searchParams.get('stage');

    if (type === 'PD' || type === 'FAB_PRO') {
      setSelectedJourney(type);

      // If stage=select is passed, directly show the stages page
      if (stage === 'select') {
        if (type === 'PD') {
          setShowPDStages(true);
        } else if (type === 'FAB_PRO') {
          setShowFabProStages(true);
        }
      }
    }
  }, [searchParams]);
  const [showPDStages, setShowPDStages] = useState(false);
  const [selectedPDStage, setSelectedPDStage] = useState<PDStageType>(null);
  const [showIdeationForm, setShowIdeationForm] = useState(false);
  const [showPOCForm, setShowPOCForm] = useState(false);

  const [showFabProForm, setShowFabProForm] = useState(false);
  const [showValidationForm, setShowValidationForm] = useState(false);
  const [showProductionReadyForm, setShowProductionReadyForm] = useState(false);
  const [showFabProStages, setShowFabProStages] = useState(false);
  const [selectedFabProStage, setSelectedFabProStage] =
    useState<FabProType>(null);
  const [showAssemblyForm, setShowAssemblyForm] = useState(false);

  // CRM intake completion modal state
  const [showCRMIntakeModal, setShowCRMIntakeModal] = useState(false);
  const [pendingJourney, setPendingJourney] = useState<'PD' | 'FAB_PRO' | null>(
    null
  );

  const handleJourneySelect = (journey: 'PD' | 'FAB_PRO') => {
    console.log('Journey selected:', journey);
    console.log('User:', user);
    console.log('User role:', user?.role);
    console.log('Is CRM intake complete:', isCRMIntakeComplete);
    console.log('CRM intake data:', crmIntake);
    console.log('Should check CRM:', shouldCheckCRM);

    // If user is still loading, proceed anyway - CRM check will happen later if needed
    if (userLoading || !user) {
      console.log(
        'User still loading or not available - proceeding with journey'
      );
      proceedWithJourney(journey);
      return;
    }

    // Admin, manager, and internal users can proceed without CRM intake
    if (
      user?.role === 'ADMIN' ||
      user?.role === 'MANAGER' ||
      user?.role === 'INTERNAL_USER'
    ) {
      console.log('Admin/Internal user - proceeding without CRM check');
      proceedWithJourney(journey);
      return;
    }

    // Only check CRM completion for CLIENT users
    if (user?.role === 'CLIENT') {
      console.log('CLIENT user detected - checking CRM intake status');
      if (!isCRMIntakeComplete) {
        console.log('CRM intake not complete - showing modal');
        setPendingJourney(journey);
        setShowCRMIntakeModal(true);
        return;
      } else {
        console.log('CRM intake already complete - proceeding');
      }
    }

    // Proceed with journey
    console.log('Proceeding with journey directly');
    proceedWithJourney(journey);
  };

  const proceedWithJourney = (journey: 'PD' | 'FAB_PRO') => {
    setSelectedJourney(journey);
    if (journey === 'PD') {
      setShowPDStages(true);
    } else if (journey === 'FAB_PRO') {
      setShowFabProStages(true);
    }
    console.log(`Selected journey: ${journey}`);
  };

  const handleCRMIntakeComplete = () => {
    setShowCRMIntakeModal(false);

    // Redirect to CRM intake form with return URL
    const returnUrl = encodeURIComponent('/dashboard/start-journey');
    window.location.href = `/crm-intake?returnUrl=${returnUrl}`;
  };

  const handleCRMIntakeModalClose = () => {
    setShowCRMIntakeModal(false);
    setPendingJourney(null);
  };

  const handleFabProStageSelect = (stage: FabProType) => {
    setSelectedFabProStage(stage);
    if (stage === 'part') {
      setShowFabProForm(true);
    } else if (stage === 'assembly') {
      setShowAssemblyForm(true);
    }
    console.log(`Selected FAB & MFG stage: ${stage}`);
  };

  const handlePDStageSelect = (stage: PDStageType) => {
    setSelectedPDStage(stage);
    if (stage === 'idea_concept') {
      setShowIdeationForm(true);
    } else if (stage === 'validated_poc') {
      setShowPOCForm(true);
    } else if (stage === 'validated_mvp') {
      setShowValidationForm(true);
    } else if (stage === 'production_ready') {
      setShowProductionReadyForm(true);
    }
    console.log(`Selected PD stage: ${stage}`);
  };

  const handleBackToJourneys = () => {
    const stage = searchParams.get('stage');
    const type = searchParams.get('type');

    // If we came from description page with stage=select, go back to description page
    if (stage === 'select') {
      if (type === 'PD') {
        router.push('/dashboard/product-development');
        return;
      } else if (type === 'FAB_PRO') {
        router.push('/dashboard/fab-pro');
        return;
      }
    }

    // Otherwise, reset to journey selection
    setShowPDStages(false);
    setShowFabProStages(false);
    setSelectedJourney(null);
    setSelectedPDStage(null);
    setSelectedFabProStage(null);
    setShowIdeationForm(false);
    setShowPOCForm(false);
    setShowFabProForm(false);
    setShowValidationForm(false);
    setShowProductionReadyForm(false);
    setShowAssemblyForm(false);
  };

  const handleBackToPDStages = () => {
    setShowIdeationForm(false);
    setShowPOCForm(false);
    setShowValidationForm(false);
    setShowProductionReadyForm(false);
    setSelectedPDStage(null);
  };

  const handleBackToFabProStages = () => {
    setShowFabProForm(false);
    setShowAssemblyForm(false);
    setSelectedFabProStage(null);
  };

  const handlePDFormSubmit = async (data: any) => {
    console.log('PD form submitted:', data);
    console.log('Has selectedFile:', !!data.selectedFile);
    console.log('Has selectedFiles:', !!data.selectedFiles);
    console.log('File data:', {
      selectedFile: data.selectedFile,
      selectedFiles: data.selectedFiles
    });

    // Process files first
    let selectedFile = null;
    let selectedFiles = null;

    try {
      if (data.selectedFile) {
        console.log('🔄 Processing selectedFile...');
        selectedFile = await convertFileToBase64(data.selectedFile);
        console.log(
          '✅ selectedFile processed:',
          selectedFile
            ? { name: selectedFile.name, hasData: !!selectedFile.data }
            : null
        );
      } else {
        console.log('⚠️ No selectedFile to process');
      }

      if (data.selectedFiles) {
        console.log('🔄 Processing selectedFiles...');
        selectedFiles = await convertMultipleFilesToBase64(data.selectedFiles);
        console.log('✅ selectedFiles processed:', selectedFiles);
      } else {
        console.log('⚠️ No selectedFiles to process');
      }
    } catch (error) {
      console.error('❌ File processing error:', error);
    }

    console.log('📋 Final processed files:', {
      selectedFile: selectedFile
        ? { name: selectedFile.name, hasData: !!selectedFile.data }
        : null,
      selectedFiles
    });

    // Add to dashboard with CRM intake information and complete form data
    const completeFormData = {
      ...data,
      // Ensure basic fields are set with fallbacks
      projectTitle: data.projectTitle || 'Untitled Project',
      organizationName:
        crmIntake?.organizationName ||
        data.organizationName ||
        data.companyName ||
        'Unknown Organization',
      projectDuration: data.projectDuration || data.timeline || '6 months',
      briefOverview: data.briefOverview || data.description,
      applicationUseCase: data.applicationUseCase || data.useCase,
      // Include complete file data
      selectedFile,
      selectedFiles
    };

    await submitPDProject(completeFormData);

    showToast.success(
      'PD Project submitted successfully!',
      'Your project has been added to the dashboard.'
    );
  };

  const handleFabProFormSubmit = async (data: any) => {
    console.log('FAB & MFG form submitted:', data);
    console.log('Has selectedFiles:', !!data.selectedFiles);
    console.log('File data:', { selectedFiles: data.selectedFiles });

    // Process files first
    let selectedFiles = null;

    try {
      if (data.selectedFiles) {
        console.log('🔄 Processing FAB & MFG selectedFiles...');
        selectedFiles = await convertMultipleFilesToBase64(data.selectedFiles);
        console.log('✅ FAB & MFG selectedFiles processed:', selectedFiles);
      } else {
        console.log('⚠️ No FAB & MFG selectedFiles to process');
      }
    } catch (error) {
      console.error('❌ FAB & MFG file processing error:', error);
    }

    console.log('📋 Final FAB & MFG processed files:', { selectedFiles });

    // Add to Dashboard - pass ALL form data with processed files
    await submitFabProOrder(
      { ...data, selectedFiles }, // Include processed files
      `${data.partName || data.materialType || 'Custom'} Manufacturing Order`
    );

    showToast.success(
      'FAB & MFG order submitted successfully!',
      'Your order has been added to the dashboard.'
    );
  };

  const handleAssemblyFormSubmit = async (data: any) => {
    console.log('Assembly form submitted:', data);
    console.log('Has selectedFiles:', !!data.selectedFiles);
    console.log('File data:', { selectedFiles: data.selectedFiles });

    // Process files first
    let selectedFiles = null;

    try {
      if (data.selectedFiles) {
        console.log('🔄 Processing Assembly selectedFiles...');
        selectedFiles = await convertMultipleFilesToBase64(data.selectedFiles);
        console.log('✅ Assembly selectedFiles processed:', selectedFiles);
      } else {
        console.log('⚠️ No Assembly selectedFiles to process');
      }
    } catch (error) {
      console.error('❌ Assembly file processing error:', error);
    }

    console.log('📋 Final Assembly processed files:', { selectedFiles });

    // Add to dashboard as Fab Pro order - pass all form data with defaults for required fields
    await submitFabProOrder(
      {
        ...data, // Include all form data
        selectedFiles, // Include processed files
        partName: data.partName || `${data.assemblyType || 'Custom'} Assembly`,
        quantity: data.quantity || '1',
        materialType: data.materialType || 'Assembly Components',
        requiresQC: data.requiresQC || 'no',
        processFlow: data.processFlow || 'Assembly Process',
        formType: 'ASSEMBLY' // Indicate this is an assembly form
      },
      `Assembly Order - ${data.assemblyType || 'Custom Assembly'}`
    );

    showToast.success(
      'Assembly order submitted successfully!',
      'Your order has been added to the dashboard.'
    );
  };

  // Only show loading state for critical user data that affects navigation
  // Remove the blocking loading state to make the page load instantly

  // Allow UI to render even without user data to prevent loading delays
  // CRM checks will be handled when user clicks the journey buttons

  const pdStages = [
    {
      id: 'idea_concept' as PDStageType,
      title: 'Idea / Concept',
      subtitle: 'Validated (TRL 0-3)',
      description: 'Basic principles observed and reported',
      color: 'blue'
    },
    {
      id: 'validated_poc' as PDStageType,
      title: 'Validated Proof Of Concept',
      subtitle: '(TRL 4-6)',
      description: 'Technology validated in lab environment',
      color: 'green'
    },
    {
      id: 'validated_mvp' as PDStageType,
      title: 'Validated MVP',
      subtitle: '(TRL 7-8)',
      description: 'Technology demonstrated in operational environment',
      color: 'orange'
    },
    {
      id: 'production_ready' as PDStageType,
      title: 'Production Ready Prototype',
      subtitle: '(TRL 9-10)',
      description: 'Technology proven in operational environment',
      color: 'purple'
    }
  ];

  const getColorClasses = (color: string, isSelected: boolean) => {
    const baseClasses =
      'cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105';
    const selectedClasses = isSelected ? 'ring-2 shadow-lg' : '';

    switch (color) {
      case 'blue':
        return `${baseClasses} ${selectedClasses} ${isSelected ? 'ring-blue-500' : ''}`;
      case 'green':
        return `${baseClasses} ${selectedClasses} ${isSelected ? 'ring-green-500' : ''}`;
      case 'orange':
        return `${baseClasses} ${selectedClasses} ${isSelected ? 'ring-orange-500' : ''}`;
      case 'purple':
        return `${baseClasses} ${selectedClasses} ${isSelected ? 'ring-purple-500' : ''}`;
      default:
        return baseClasses;
    }
  };

  const getTextColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'text-blue-600';
      case 'green':
        return 'text-green-600';
      case 'orange':
        return 'text-orange-600';
      case 'purple':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  // Show ideation form if selected
  if (showIdeationForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <IdeationForm
            onBack={handleBackToPDStages}
            onSubmit={handlePDFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show POC form if selected
  if (showPOCForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <POCForm
            onBack={handleBackToPDStages}
            onSubmit={handlePDFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show FAB & MFG form if selected
  if (showFabProForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <FabProForm
            onBack={handleBackToFabProStages}
            onSubmit={handleFabProFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show Validation form if selected
  if (showValidationForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <ValidationForm
            onBack={handleBackToPDStages}
            onSubmit={handlePDFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show Production Ready form if selected
  if (showProductionReadyForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <ProductionReadyForm
            onBack={handleBackToPDStages}
            onSubmit={handlePDFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show Assembly form if selected
  if (showAssemblyForm) {
    return (
      <PageContainer scrollable={false}>
        <div className='mx-auto max-w-4xl'>
          <AssemblyFormWithPopup
            onBack={handleBackToFabProStages}
            onSubmit={handleAssemblyFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className='mx-auto max-w-4xl'>
        <div className='space-y-6'>
          {/* Header with Back Button */}
          <div className='flex items-start justify-between'>
            <div className='flex items-center space-x-4'>
              {(showPDStages || showFabProStages) && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleBackToJourneys}
                  className='flex items-center justify-center p-2'
                >
                  <ArrowLeft className='h-4 w-4' />
                </Button>
              )}
              <Heading
                title={
                  showPDStages
                    ? 'Product Development Journey'
                    : showFabProStages
                      ? 'Fabrication & Manufacturing Journey'
                      : 'Start Journey'
                }
                description={
                  showPDStages
                    ? 'Select your Technology Readiness Level (TRL) stage'
                    : showFabProStages
                      ? 'Choose between Part or Assembly fabrication'
                      : 'Choose your path to begin your journey'
                }
              />
            </div>
          </div>

          {/* Main Journey Selection */}
          {!showPDStages && !showFabProStages && (
            <div className='flex min-h-[60vh] w-full items-center justify-center'>
              <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
                {/* PD Box */}
                <Card
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                    selectedJourney === 'PD'
                      ? 'shadow-lg ring-2 ring-blue-500'
                      : ''
                  }`}
                  onClick={() => handleJourneySelect('PD')}
                >
                  <CardContent className='flex items-center justify-center p-16'>
                    <div className='space-y-4 text-center'>
                      <div className='text-6xl font-bold text-blue-600'>PD</div>
                      <div className='text-muted-foreground text-lg'>
                        Product Development
                      </div>
                      <Button
                        variant={
                          selectedJourney === 'PD' ? 'default' : 'outline'
                        }
                        size='lg'
                        className='mt-4'
                      >
                        Start PD Journey
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* FAB and PRO Box */}
                <Card
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                    selectedJourney === 'FAB_PRO'
                      ? 'shadow-lg ring-2 ring-green-500'
                      : ''
                  }`}
                  onClick={() => handleJourneySelect('FAB_PRO')}
                >
                  <CardContent className='flex items-center justify-center p-16'>
                    <div className='space-y-4 text-center'>
                      <div className='text-4xl font-bold text-green-600'>
                        FAB & MFG
                      </div>
                      <div className='text-muted-foreground text-lg'>
                        Fabrication & Manufacturing
                      </div>
                      <Button
                        variant={
                          selectedJourney === 'FAB_PRO' ? 'default' : 'outline'
                        }
                        size='lg'
                        className='mt-4'
                      >
                        Start FAB & MFG Journey
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* PD Stages Selection */}
          {showPDStages && (
            <div className='mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2'>
              {pdStages.map((stage: any) => (
                <Card
                  key={stage.id}
                  className={getColorClasses(
                    stage.color,
                    selectedPDStage === stage.id
                  )}
                  onClick={() => handlePDStageSelect(stage.id)}
                >
                  <CardContent className='p-8'>
                    <div className='space-y-4 text-center'>
                      <div
                        className={`text-2xl font-bold ${getTextColorClasses(stage.color)}`}
                      >
                        {stage.title}
                      </div>
                      <div className='text-muted-foreground text-lg font-semibold'>
                        {stage.subtitle}
                      </div>
                      <div className='text-muted-foreground text-sm'>
                        {stage.description}
                      </div>
                      <Button
                        variant={
                          selectedPDStage === stage.id ? 'default' : 'outline'
                        }
                        size='lg'
                        className='mt-4'
                      >
                        Select Stage
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* FAB & MFG Stages Selection */}
          {showFabProStages && (
            <div className='mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2'>
              {/* Part Box */}
              <Card
                className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                  selectedFabProStage === 'part'
                    ? 'shadow-lg ring-2 ring-blue-500'
                    : ''
                }`}
                onClick={() => handleFabProStageSelect('part')}
              >
                <CardContent className='flex items-center justify-center p-12'>
                  <div className='space-y-3 text-center'>
                    <div className='text-4xl font-bold text-blue-600'>PART</div>
                    <div className='text-muted-foreground text-base'>
                      Individual Component Fabrication
                    </div>
                    <Button
                      variant={
                        selectedFabProStage === 'part' ? 'default' : 'outline'
                      }
                      size='default'
                      className='mt-3'
                    >
                      Select Part
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Assembly Box */}
              <Card
                className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                  selectedFabProStage === 'assembly'
                    ? 'shadow-lg ring-2 ring-green-500'
                    : ''
                }`}
                onClick={() => handleFabProStageSelect('assembly')}
              >
                <CardContent className='flex items-center justify-center p-12'>
                  <div className='space-y-3 text-center'>
                    <div className='text-4xl font-bold text-green-600'>
                      ASSEMBLY
                    </div>
                    <div className='text-muted-foreground text-base'>
                      Multi-Component Assembly
                    </div>
                    <Button
                      variant={
                        selectedFabProStage === 'assembly'
                          ? 'default'
                          : 'outline'
                      }
                      size='default'
                      className='mt-3'
                    >
                      Select Assembly
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Selection Feedback */}
          {selectedJourney && !showPDStages && !showFabProStages && (
            <div className='mt-8 text-center'>
              <p className='text-muted-foreground text-lg'>
                You selected:{' '}
                <span className='text-foreground font-semibold'>
                  {selectedJourney === 'PD'
                    ? 'Product Development'
                    : 'Fabrication & Manufacturing'}
                </span>
              </p>
            </div>
          )}

          {selectedPDStage && showPDStages && (
            <div className='mt-8 text-center'>
              <p className='text-muted-foreground text-lg'>
                Selected TRL Stage:{' '}
                <span className='text-foreground font-semibold'>
                  {
                    pdStages.find((stage) => stage.id === selectedPDStage)
                      ?.title
                  }
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CRM Intake Completion Modal - Only for CLIENT users */}
      {user?.role === 'CLIENT' && (
        <CRMIntakeModal
          isOpen={showCRMIntakeModal}
          onClose={handleCRMIntakeModalClose}
          onComplete={handleCRMIntakeComplete}
          journeyType={pendingJourney || 'PD'}
        />
      )}
    </PageContainer>
  );
}
