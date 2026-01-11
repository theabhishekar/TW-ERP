// @ts-nocheck
import {
  PDFormSubmission,
  FabProFormSubmission
} from '../../user-dashboard/utils/form-integration';

// Hook for internal users to handle form submissions on behalf of other users
export const useInternalFormIntegration = () => {
  const submitPDProjectForUser = async (
    formData: PDFormSubmission,
    onBehalfOfUserId: string
  ) => {
    // Extract relevant information
    const customerName = formData.organizationName || 'Unknown Customer';
    const projectName = formData.projectTitle || 'Untitled Project';

    // Calculate dates based on project duration or use defaults
    const startDate = new Date().toISOString().split('T')[0];
    let dueDate = new Date();

    if (formData.projectDuration) {
      const durationMatch = formData.projectDuration.match(/(\d+)/);
      const months = durationMatch ? parseInt(durationMatch[1]) : 6;
      dueDate.setMonth(dueDate.getMonth() + months);
    } else {
      dueDate.setMonth(dueDate.getMonth() + 6);
    }

    try {
      const res = await fetch('/api/internal/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Include all form data fields
          ...formData,
          // Override with API-specific fields
          userId: onBehalfOfUserId, // The user this project is for
          projectName,
          startDate,
          dueDate: dueDate.toISOString().split('T')[0],
          // Mark as submitted by internal user
          submittedByInternal: true
        })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save project');
      }

      const saved = await res.json();
      console.log('Project saved on behalf of user:', saved);
      return saved;
    } catch (err) {
      console.error('Error saving project for user', err);
      throw err;
    }
  };

  const submitAssemblyOrderForUser = async (
    formData: any, // Assembly form data structure
    onBehalfOfUserId: string,
    projectTitle?: string
  ) => {
    console.log(
      'submitAssemblyOrderForUser called with:',
      formData,
      onBehalfOfUserId,
      projectTitle
    );

    // Create order name from available information
    const orderName = projectTitle || 'Assembly Order';

    // Calculate dates (default 3 months for assembly orders)
    const startDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 3);

    try {
      // Store complete form data in orderData field for view component
      const payload = {
        userId: onBehalfOfUserId, // The user this order is for
        orderName,
        startDate,
        dueDate: dueDate.toISOString().split('T')[0],
        serviceType: 'FABRICATION_PROTOTYPING',
        // Store ALL form data in orderData for the view component
        orderData: {
          ...formData, // Include all original form fields
          orderName,
          startDate,
          dueDate: dueDate.toISOString().split('T')[0],
          submittedAt: new Date().toISOString()
        },
        // Mark as submitted by internal user
        submittedByInternal: true
      };

      console.log('Sending payload to /api/internal/orders:', payload);

      const res = await fetch('/api/internal/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save assembly order');
      }

      const saved = await res.json();
      console.log('Assembly order saved on behalf of user:', saved);
      return saved;
    } catch (err) {
      console.error('Error saving assembly order for user', err);
      throw err;
    }
  };

  const submitFabProOrderForUser = async (
    formData: FabProFormSubmission,
    onBehalfOfUserId: string,
    projectTitle?: string
  ) => {
    console.log(
      'submitFabProOrderForUser called with:',
      formData,
      onBehalfOfUserId,
      projectTitle
    );

    // Create order name from available information
    const orderName =
      projectTitle ||
      `${formData.materialType || 'Custom'} ${formData.processFlow || 'Manufacturing'}`;

    // Calculate dates (default 3 months for fab orders)
    const startDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 3);

    try {
      // Store complete form data in orderData field for view component
      const payload = {
        userId: onBehalfOfUserId, // The user this order is for
        orderName,
        startDate,
        dueDate: dueDate.toISOString().split('T')[0],
        serviceType: 'FABRICATION_PROTOTYPING',
        // Store ALL form data in orderData for the view component
        orderData: {
          ...formData, // Include all original form fields
          orderName,
          startDate,
          dueDate: dueDate.toISOString().split('T')[0],
          submittedAt: new Date().toISOString()
        },
        // Mark as submitted by internal user
        submittedByInternal: true
      };

      console.log('Sending payload to /api/internal/orders:', payload);

      const res = await fetch('/api/internal/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save order');
      }

      const saved = await res.json();
      console.log('Order saved on behalf of user:', saved);
      return saved;
    } catch (err) {
      console.error('Error saving order for user', err);
      throw err;
    }
  };

  return {
    submitPDProjectForUser,
    submitFabProOrderForUser,
    submitAssemblyOrderForUser
  };
};
