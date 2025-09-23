import { z } from 'zod';

export const crmIntakeSchema = z.object({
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

  // Purpose of Visit
  purposeOfVisit: z
    .array(
      z.enum([
        'PRODUCT_DEVELOPMENT',
        'FABRICATION_MANUFACTURING',
        'INCUBATION',
        'LEARNING_DEVELOPMENT',
        'EVENTS',
        'COMMUNITY',
        'EXPLORE_TWORKS',
        'CAREERS_INTERNSHIPS',
        'OTHER'
      ])
    )
    .min(1, 'Please select at least one purpose'),
  otherPurpose: z.string().optional(),

  // Project Description
  projectDescription: z
    .string()
    .min(10, 'Please provide at least 10 characters')
    .max(500, 'Description must be under 500 characters'),

  // Discovery Source
  discoverySource: z.enum([
    'NEWSLETTER',
    'SOCIAL_MEDIA',
    'WEBSITE',
    'WALK_IN',
    'REFERRAL',
    'OTHER'
  ]),
  otherSource: z.string().optional(),

  // Disclaimer Agreement
  disclaimerAgreed: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the disclaimer to proceed'
  })
});

export type CRMIntakeFormData = z.infer<typeof crmIntakeSchema>;
