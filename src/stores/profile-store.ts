// @ts-nocheck
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ProfileData {
  role: 'individual' | 'startup' | 'industry' | 'academia' | 'vendor' | 'other';
  customRole?: string;
  organizationName: string;
}

interface ProfileStore {
  profile: ProfileData | null;
  isProfileComplete: boolean;
  setProfile: (profile: ProfileData) => void;
  clearProfile: () => void;
  getDisplayName: () => string;
  getDisplayRole: () => string;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profile: null,
      isProfileComplete: false,

      setProfile: (profile: ProfileData) => {
        set({
          profile,
          isProfileComplete: true
        });
      },

      clearProfile: () => {
        set({
          profile: null,
          isProfileComplete: false
        });
      },

      getDisplayName: () => {
        const { profile } = get();
        return profile?.organizationName || 'Unknown Organization';
      },

      getDisplayRole: () => {
        const { profile } = get();
        if (!profile) return 'Unknown Role';

        if (profile.role === 'other' && profile.customRole) {
          return profile.customRole;
        }

        const roleLabels = {
          individual: 'indiviual',
          startup: 'Startup',
          industry: 'Industry / Corporation',
          academia: 'Academia / University',
          vendor: 'Vendor',
          other: 'Other:'
        };

        return roleLabels[profile.role] || 'Unknown Role';
      }
    }),
    {
      name: 'profile-storage'
    }
  )
);
