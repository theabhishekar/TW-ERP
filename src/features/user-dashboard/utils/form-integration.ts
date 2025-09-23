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

// Fab Pro Form Data Interface
export interface FabProFormSubmission {
  quantity: string;
  materialType: string;
  processFlow: string;
  // Add other fields as needed
}

// Hook to handle form submissions
export const useFormIntegration = () => {
  const { addPDProject, addFabProOrder } = useDashboardStore();

  const submitPDProject = (formData: PDFormSubmission) => {
    // Extract relevant information and generate missing data
    const customerName = formData.organizationName || 'Unknown Customer';
    const projectName = formData.projectTitle || 'Untitled Project';

    // Calculate dates based on project duration or use defaults
    const startDate = new Date().toISOString().split('T')[0];
    let dueDate = new Date();

    if (formData.projectDuration) {
      // Extract months from duration (assuming format like "3-6 months")
      const durationMatch = formData.projectDuration.match(/(\d+)/);
      const months = durationMatch ? parseInt(durationMatch[1]) : 6;
      dueDate.setMonth(dueDate.getMonth() + months);
    } else {
      // Default to 6 months
      dueDate.setMonth(dueDate.getMonth() + 6);
    }

    const projectId = generateProjectId();
    
    // Add to dashboard (this will automatically sync to kanban)
    addPDProject({
      projectId,
      projectName,
      customerName,
      startDate,
      dueDate: dueDate.toISOString().split('T')[0],
      briefOverview: formData.briefOverview,
      applicationUseCase: formData.applicationUseCase,
      projectDuration: formData.projectDuration,
      organizationName: formData.organizationName
    });
  };

  const submitFabProOrder = (
    formData: FabProFormSubmission,
    projectTitle?: string
  ) => {
    // Create order name from available information
    const orderName =
      projectTitle ||
      `${formData.materialType || 'Custom'} ${formData.processFlow || 'Manufacturing'}`;
    const customerName = 'Customer'; // This would come from user context or form

    // Calculate dates (default 3 months for fab orders)
    const startDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 3);

    const orderId = generateOrderId();
    
    // Add to dashboard (this will automatically sync to kanban)
    addFabProOrder({
      orderId,
      orderName,
      customerName,
      startDate,
      dueDate: dueDate.toISOString().split('T')[0],
      quantity: formData.quantity,
      materialType: formData.materialType,
      processFlow: formData.processFlow
    });
  };

  return {
    submitPDProject,
    submitFabProOrder
  };
};
