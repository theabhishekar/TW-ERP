import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST() {
  try {
    const user = await getCurrentUser();

    let userId = user?.id;
    if (!userId) {
      console.log('No authenticated user, using fallback for testing');
      userId = 'test-user-id';
    }

    // Sample complete form data for testing
    const sampleOrderData = {
      orderName: 'Precision CNC Machined Parts',
      projectTitle: 'Custom Aluminum Housing for IoT Device',
      briefDescription:
        'Need precision machined aluminum housings for a new IoT sensor device. The parts will house sensitive electronic components and require specific tolerances.',
      quantity: '50',
      materialType: 'Aluminum 6061-T6',
      dimensions: 'Length: 120mm, Width: 80mm, Height: 30mm',
      tolerances: '±0.1mm for critical dimensions, ±0.2mm for non-critical',
      surfaceFinish: 'Anodized Type II, Clear',
      processFlow:
        'CNC machining -> Deburring -> Cleaning -> Anodizing -> Quality inspection',
      timeline: '3-4 weeks',
      budgetRange: '$2000 - $3000',
      urgencyLevel: 'Standard',
      applicationArea: 'IoT/Electronics',
      specialRequirements:
        'Need IP65 rating for outdoor use. All edges must be deburred to prevent cuts during assembly.',
      manufacturingProcess: ['CNC Machining', 'Anodizing'],
      postProcessing: ['Deburring', 'Surface Treatment'],
      qualityRequirements:
        'Dimensional inspection report required. Visual inspection for surface defects.',
      packagingRequirements:
        'Individual bubble wrap for each part, packed in anti-static bags',
      deliveryLocation: 'T-Works Facility, Hyderabad',
      contactName: 'John Smith',
      contactEmail: 'john.smith@example.com',
      contactPhone: '+91 9876543210',
      organizationName: 'TechStart Solutions',
      previousExperience:
        'We have worked with similar aluminum parts before but this is our first time requiring anodizing.',
      additionalNotes:
        'Please provide material certificates. We may need additional quantities in the future if this prototype is successful.',
      selectedFiles: {
        technicalDrawings: [
          { name: 'housing_drawing_v2.pdf', size: 2457600 },
          { name: 'assembly_drawing.pdf', size: 1843200 }
        ],
        cadFiles: [
          { name: 'housing_model.step', size: 5632100 },
          { name: 'housing_assembly.iges', size: 3421800 }
        ],
        referenceImages: [
          { name: 'reference_design.jpg', size: 856400 },
          { name: 'similar_product.png', size: 1234500 }
        ]
      },
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0], // 30 days from now
      submittedAt: new Date().toISOString()
    };

    // Generate order number
    const orderNumber = `TW/FP/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    // Create a default project for this order
    const defaultProject = await db.project.create({
      data: {
        projectNumber: `TW/PD/25/${Date.now().toString().slice(-4)}`,
        title: sampleOrderData.orderName,
        description: sampleOrderData.briefDescription,
        userId: userId,
        serviceType: 'FABRICATION_PROTOTYPING',
        status: 'RFQ_SUBMITTED' as any
      }
    });

    const order = await db.order.create({
      data: {
        orderNumber,
        projectId: defaultProject.id,
        userId: userId,
        createdById: userId,
        serviceType: 'FABRICATION_PROTOTYPING',
        status: 'RFQ_SUBMITTED' as any,
        orderData: sampleOrderData
      }
    });

    // Fetch the order with includes separately to avoid type issues
    const orderWithIncludes = await db.order.findUnique({
      where: { id: order.id },
      include: {
        project: {
          select: {
            title: true
          }
        },
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return NextResponse.json(
      {
        message: 'Sample Fab & Pro order created successfully',
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          projectTitle: orderWithIncludes?.project?.title,
          customerName: orderWithIncludes?.user
            ? `${orderWithIncludes.user.firstName} ${orderWithIncludes.user.lastName}`
            : 'Test User',
          status: order.status
        }
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create sample order error:', error);
    return NextResponse.json(
      { error: 'Failed to create sample order' },
      { status: 500 }
    );
  }
}
