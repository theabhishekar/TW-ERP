'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useFormIntegration } from '../../user-dashboard/utils/form-integration';
import { useCRMIntake } from '@/hooks/use-crm-intake';
import { useCurrentUser } from '@/hooks/use-current-user';
import CRMIntakeModal from '@/components/modal/crm-intake-modal';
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

export default function StartJourneyPage() {
  const { submitPDProject, submitFabProOrder } = useFormIntegration();
  const { user, loading: userLoading } = useCurrentUser();

  // Only check CRM intake for CLIENT users
  const shouldCheckCRM = user?.role === 'CLIENT';
  const { crmIntake, isCRMIntakeComplete, isLoading } =
    useCRMIntake(shouldCheckCRM);

  // Debug logging
  console.log('Start Journey Debug:');
  console.log('- User loading:', userLoading);
  console.log('- User:', user);
  console.log('- Should check CRM:', shouldCheckCRM);
  console.log('- CRM intake loading:', isLoading);
  console.log('- CRM intake complete:', isCRMIntakeComplete);
  console.log('- CRM intake data:', crmIntake);

  const [selectedJourney, setSelectedJourney] = useState<JourneyType>(null);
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
    console.log(`Selected FAB & PRO stage: ${stage}`);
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

  const handlePDFormSubmit = (data: any) => {
    console.log('PD form submitted:', data);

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
      applicationUseCase: data.applicationUseCase || data.useCase
    };

    submitPDProject(completeFormData);

    alert('PD Project submitted successfully and added to User Dashboard!');
    // Navigate back to main page
    handleBackToJourneys();
  };

  const handleFabProFormSubmit = (data: any) => {
    console.log('FAB & PRO form submitted:', data);

    // Add to User Dashboard - pass ALL form data
    submitFabProOrder(
      data, // Pass the complete form data instead of just a subset
      `${data.partName || data.materialType || 'Custom'} Manufacturing Order`
    );

    alert(
      'FAB & PRO order submitted successfully and added to User Dashboard!'
    );
    // Navigate back to main page
    handleBackToJourneys();
  };

  const handleAssemblyFormSubmit = async (data: any) => {
    console.log('Assembly form submitted:', data);

    if (!data.items || data.items.length === 0) {
      alert('Please add at least one component to the assembly');
      return;
    }

    try {
      // Create order name based on the components
      const orderName =
        data.items.length > 1
          ? `Multi-Component Assembly (${data.items.length} components)`
          : `Assembly Order - ${data.items[0]?.partName || 'Single Component'}`;

      // Submit to the new multi-assembly API
      const response = await fetch('/api/orders/multi-assembly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderName,
          components: data.items
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit assembly order');
      }

      const result = await response.json();
      console.log('Assembly order submitted successfully:', result);

      alert(
        `Successfully submitted 1 assembly order with ${data.items.length} component${data.items.length > 1 ? 's' : ''}`
      );

      // Navigate to dashboard (it will refresh on load)
      window.location.href = '/dashboard/user-dashboard';
    } catch (error) {
      console.error('Error submitting assembly order:', error);
      alert('Failed to submit assembly order. Please try again.');
    }
  };

  // Show loading state while checking user and CRM intake status (only if needed)
  if (userLoading || (shouldCheckCRM && isLoading)) {
    return (
      <PageContainer>
        <div className='flex min-h-[400px] items-center justify-center'>
          <div className='text-center'>
            <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
            <p className='text-muted-foreground'>Loading...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  // Show login message if no user is found
  if (!user) {
    return (
      <PageContainer>
        <div className='flex min-h-[400px] items-center justify-center'>
          <div className='text-center'>
            <p className='text-muted-foreground'>
              Please log in to access the journey selection.
            </p>
          </div>
        </div>
      </PageContainer>
    );
  }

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
      <PageContainer>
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
      <PageContainer>
        <div className='mx-auto max-w-4xl'>
          <POCForm
            onBack={handleBackToPDStages}
            onSubmit={handlePDFormSubmit}
          />
        </div>
      </PageContainer>
    );
  }

  // Show FAB & PRO form if selected
  if (showFabProForm) {
    return (
      <PageContainer>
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
      <PageContainer>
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
      <PageContainer>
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
      <PageContainer>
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
      <div className='space-y-6'>
        {/* Header with Back Button */}
        <div className='flex items-start justify-between'>
          <div className='flex items-center space-x-4'>
            {(showPDStages || showFabProStages) && (
              <Button
                variant='outline'
                size='sm'
                onClick={handleBackToJourneys}
                className='flex items-center space-x-2'
              >
                <ArrowLeft className='h-4 w-4' />
                <span>Back</span>
              </Button>
            )}
            <Heading
              title={
                showPDStages
                  ? 'Product Development Journey'
                  : showFabProStages
                    ? 'Fabrication & Production Journey'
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
                      variant={selectedJourney === 'PD' ? 'default' : 'outline'}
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
                      FAB & PRO
                    </div>
                    <div className='text-muted-foreground text-lg'>
                      Fabrication & Production
                    </div>
                    <Button
                      variant={
                        selectedJourney === 'FAB_PRO' ? 'default' : 'outline'
                      }
                      size='lg'
                      className='mt-4'
                    >
                      Start FAB & PRO Journey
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
            {pdStages.map((stage) => (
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

        {/* FAB & PRO Stages Selection */}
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
                      selectedFabProStage === 'assembly' ? 'default' : 'outline'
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
                  : 'Fabrication & Production'}
              </span>
            </p>
          </div>
        )}

        {selectedPDStage && showPDStages && (
          <div className='mt-8 text-center'>
            <p className='text-muted-foreground text-lg'>
              Selected TRL Stage:{' '}
              <span className='text-foreground font-semibold'>
                {pdStages.find((stage) => stage.id === selectedPDStage)?.title}
              </span>
            </p>
          </div>
        )}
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
