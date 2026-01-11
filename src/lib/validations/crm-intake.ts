// @ts-nocheck
import { z } from 'zod';

export const crmIntakeSchema = z
  .object({
    // User Type
    userType: z.enum([
      'INDIVIDUAL',
      'STARTUP',
      'INDUSTRY_CORPORATION',
      'ACADEMIA_UNIVERSITY',
      'VENDOR',
      'OTHER'
    ]),
    otherUserType: z.string().optional(),

    // Personal Information
    fullName: z.string().min(1, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    organizationName: z.string().optional(),
    gst: z.string().optional(),

    // Address Information
    shippingAddress: z.string().min(1, 'Shipping address is required'),
    billingAddress: z.string().min(1, 'Billing address is required'),

    // Project Description (hidden field)
    projectDescription: z.string().optional(),

    // Discovery Source
    discoverySource: z.enum([
      'NEWSLETTER',
      'SOCIAL_MEDIA',
      'WEBSITE',
      'WALK_IN',
      'REFERRAL',
      'OTHER'
    ]),
    otherSource: z.string().optional()
  })
  .refine(
    (data) => {
      // Make GST required for STARTUP and INDUSTRY_CORPORATION
      if (
        data.userType === 'STARTUP' ||
        data.userType === 'INDUSTRY_CORPORATION'
      ) {
        return data.gst && data.gst.trim().length > 0;
      }
      return true;
    },
    {
      message: 'GST number is required for startups and corporations',
      path: ['gst']
    }
  );

export type CRMIntakeFormData = z.infer<typeof crmIntakeSchema>;
