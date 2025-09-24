import { useDashboardStore } from '../store/dashboard-store';

// Utility to generate IDs (keeping for compatibility, but dashboard store will generate its own)
export const generateProjectId = () => `PD-${Date.now().toString().slice(-6)}`;
export const generateOrderId = () => `FP-${Date.now().toString().slice(-6)}`;

// PD Form Data Interface (matches the production ready form)
export interface PDFormSubmission {
  projectTitle: string;
  organizationName: string;
  projectDuration?: string;
  briefOverview?: string;
  applicationUseCase?: string;
  // Add other fields as needed
}

// Fab Pro Form Data Interface (matches FabProForm component)
export interface FabProFormSubmission {
  partName: string;
  quantity: string;
  materialType: string;
  materialGrade?: string;
  requiresQC: string;
  processFlow: string;
  subProcess?: string;
  postProcessing?: string;
  qcNotes?: string;
  // Advanced requirements fields
  processSteps?: Array<{ id: string; step: string }>;
  // File information from form (we'll store file metadata, not actual files)
  selectedFiles?: {
    engineeringDesign?: { name: string; size: number; type: string } | null;
    drawing2d?: { name: string; size: number; type: string } | null;
    advanced?: { name: string; size: number; type: string } | null;
  };
}

// Hook to handle form submissions
export const useFormIntegration = () => {
  const { addPDProject, addFabProOrder } = useDashboardStore();

  const submitPDProject = (formData: PDFormSubmission) => {
    // Extract relevant information
    const customerName = formData.organizationName || 'Unknown Customer';
    const projectName = formData.projectTitle || 'Untitled Project';

    // Calculate dates based on project duration or use defaults (client-side fallback)
    const startDate = new Date().toISOString().split('T')[0];
    let dueDate = new Date();

    if (formData.projectDuration) {
      const durationMatch = formData.projectDuration.match(/(\d+)/);
      const months = durationMatch ? parseInt(durationMatch[1]) : 6;
      dueDate.setMonth(dueDate.getMonth() + months);
    } else {
      dueDate.setMonth(dueDate.getMonth() + 6);
    }

    // Persist to server DB via API route
    (async () => {
      try {
        // Try to fetch current user from server (session-based)
        let userId: string | null = null;
        try {
          const me = await fetch('/api/auth/me');
          if (me.ok) {
            const json = await me.json();
            userId = json?.user?.id || null;
          }
        } catch (e) {
          // ignore, fallback to client-generated id
        }

        const res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            // Include all form data fields first
            ...formData,
            // Then override with specific API fields
            userId,
            projectName,
            startDate,
            dueDate: dueDate.toISOString().split('T')[0]
          })
        });

        if (!res.ok) {
          console.error('Failed to persist project to server');
          // Don't add to local store to avoid duplicate data sources
          throw new Error('Failed to save project');
        }

        const saved = await res.json();
        console.log('Project saved to database:', saved);

        // Refresh projects from API instead of adding to local store
        const { loadProjectsFromAPI } = useDashboardStore.getState();
        await loadProjectsFromAPI();
      } catch (err) {
        console.error('Error saving project', err);
        // For now, don't add to local store - user should retry or projects will be empty
        // This ensures we don't have duplicate data sources
      }
    })();
  };

  const submitFabProOrder = (
    formData: FabProFormSubmission,
    projectTitle?: string
  ) => {
    console.log('submitFabProOrder called with:', formData, projectTitle);

    // Create order name from available information
    const orderName =
      projectTitle ||
      `${formData.materialType || 'Custom'} ${formData.processFlow || 'Manufacturing'}`;

    // Calculate dates (default 3 months for fab orders)
    const startDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 3);

    console.log('About to call API with orderName:', orderName);

    // Persist to server DB via API route
    (async () => {
      try {
        // Try to fetch current user from server (session-based)
        let userId: string | null = null;
        try {
          const me = await fetch('/api/auth/me');
          if (me.ok) {
            const json = await me.json();
            userId = json?.user?.id || null;
          }
        } catch (e) {
          // ignore, fallback to client-generated id
        }

        // Store complete form data in orderData field for view component
        const payload = {
          userId,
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
          }
        };

        console.log('Sending payload to /api/orders:', payload);

        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          console.error('Failed to persist order to server');
          throw new Error('Failed to save order');
        }

        const saved = await res.json();
        console.log('Order saved to database:', saved);

        // Refresh orders from API instead of adding to local store
        const { loadOrdersFromAPI } = useDashboardStore.getState();
        await loadOrdersFromAPI();
      } catch (err) {
        console.error('Error saving order', err);
        // For now, don't add to local store - user should retry or orders will be empty
        // This ensures we don't have duplicate data sources
      }
    })();
  };

  return {
    submitPDProject,
    submitFabProOrder
  };
};
