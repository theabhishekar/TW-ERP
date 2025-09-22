'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import IdeationForm from './ideation-form';
import POCForm from './poc-form';
import FabProForm from './fab-pro-form';
import ValidationForm from './validation-form';
import ProductionReadyForm from './production-ready-form';
import AssemblyForm from './assembly-form';

type JourneyType = 'PD' | 'FAB_PRO' | null;
type PDStageType =
  | 'idea_concept'
  | 'validated_poc'
  | 'validated_mvp'
  | 'production_ready'
  | null;

type FabProType = 'part' | 'assembly' | null;

export default function StartJourneyPage() {
  const [selectedJourney, setSelectedJourney] = useState<JourneyType>(null);
  const [showPDStages, setShowPDStages] = useState(false);
  const [selectedPDStage, setSelectedPDStage] = useState<PDStageType>(null);
  const [showIdeationForm, setShowIdeationForm] = useState(false);
  const [showPOCForm, setShowPOCForm] = useState(false);
  const [showFabProForm, setShowFabProForm] = useState(false);
  const [showValidationForm, setShowValidationForm] = useState(false);
  const [showProductionReadyForm, setShowProductionReadyForm] = useState(false);
  const [showFabProStages, setShowFabProStages] = useState(false);
  const [selectedFabProStage, setSelectedFabProStage] = useState<FabProType>(null);
  const [showAssemblyForm, setShowAssemblyForm] = useState(false);

  const handleJourneySelect = (journey: 'PD' | 'FAB_PRO') => {
    setSelectedJourney(journey);
    if (journey === 'PD') {
      setShowPDStages(true);
    } else if (journey === 'FAB_PRO') {
      setShowFabProStages(true);
    }
    console.log(`Selected journey: ${journey}`);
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

  const handleIdeationFormSubmit = (data: any) => {
    console.log('Ideation form submitted:', data);
    // Here you would typically send the data to your backend
    alert('Ideation form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

  const handlePOCFormSubmit = (data: any) => {
    console.log('POC form submitted:', data);
    // Here you would typically send the data to your backend
    alert('POC form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

  const handleFabProFormSubmit = (data: any) => {
    console.log('FAB & PRO form submitted:', data);
    // Here you would typically send the data to your backend
    alert('FAB & PRO form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

  const handleValidationFormSubmit = (data: any) => {
    console.log('Validation form submitted:', data);
    // Here you would typically send the data to your backend
    alert('Validation form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

  const handleProductionReadyFormSubmit = (data: any) => {
    console.log('Production Ready form submitted:', data);
    // Here you would typically send the data to your backend
    alert('Production Ready form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

  const handleAssemblyFormSubmit = (data: any) => {
    console.log('Assembly form submitted:', data);
    // Here you would typically send the data to your backend
    alert('Assembly form submitted successfully!');
    // You could redirect to a success page or show a success message
  };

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
            onSubmit={handleIdeationFormSubmit}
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
          <POCForm onBack={handleBackToPDStages} onSubmit={handlePOCFormSubmit} />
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
            onSubmit={handleValidationFormSubmit}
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
            onSubmit={handleProductionReadyFormSubmit}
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
          <AssemblyForm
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
          <div className='flex justify-center items-center min-h-[60vh] w-full'>
            <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
              {/* PD Box */}
              <Card
              className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                selectedJourney === 'PD' ? 'shadow-lg ring-2 ring-blue-500' : ''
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
          <div className='mx-auto flex max-w-4xl flex-col gap-4'>
            {pdStages.map((stage) => (
              <Card
                key={stage.id}
                className={getColorClasses(
                  stage.color,
                  selectedPDStage === stage.id
                )}
                onClick={() => handlePDStageSelect(stage.id)}
              >
                <CardContent className='px-8 py-4'>
                  <div className='flex items-center justify-between'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-4'>
                        <div
                          className={`text-lg font-bold ${getTextColorClasses(stage.color)}`}
                        >
                          {stage.title}
                        </div>
                        <div className='text-muted-foreground text-sm font-semibold'>
                          {stage.subtitle}
                        </div>
                      </div>
                      <div className='text-muted-foreground text-xs mt-1'>
                        {stage.description}
                      </div>
                    </div>
                    <div className='ml-6'>
                      <Button
                        variant={
                          selectedPDStage === stage.id ? 'default' : 'outline'
                        }
                        size='sm'
                      >
                        Select
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* FAB & PRO Stages Selection */}
        {showFabProStages && (
          <div className='mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2'>
            {/* Part Box */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                selectedFabProStage === 'part' ? 'shadow-lg ring-2 ring-blue-500' : ''
              }`}
              onClick={() => handleFabProStageSelect('part')}
            >
              <CardContent className='flex items-center justify-center p-16'>
                <div className='space-y-4 text-center'>
                  <div className='text-6xl font-bold text-blue-600'>PART</div>
                  <div className='text-muted-foreground text-lg'>
                    Individual Component Fabrication
                  </div>
                  <Button
                    variant={selectedFabProStage === 'part' ? 'default' : 'outline'}
                    size='lg'
                    className='mt-4'
                  >
                    Select Part
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Assembly Box */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                selectedFabProStage === 'assembly' ? 'shadow-lg ring-2 ring-green-500' : ''
              }`}
              onClick={() => handleFabProStageSelect('assembly')}
            >
              <CardContent className='flex items-center justify-center p-16'>
                <div className='space-y-4 text-center'>
                  <div className='text-4xl font-bold text-green-600'>ASSEMBLY</div>
                  <div className='text-muted-foreground text-lg'>
                    Multi-Component Assembly
                  </div>
                  <Button
                    variant={selectedFabProStage === 'assembly' ? 'default' : 'outline'}
                    size='lg'
                    className='mt-4'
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
    </PageContainer>
  );
}