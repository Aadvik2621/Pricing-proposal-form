import { ProposalSubmissionV2 } from '@/types/proposalV2';
import { AdminCosts } from '@/types/proposal';
import { InclusionCosts } from '@/types/site';

const STORAGE_KEYS = {
  PROPOSALS: 'bidbuilder_proposals_v2',
  ADMIN_COSTS: 'bidbuilder_admin_costs',
  INCLUSION_COSTS: 'bidbuilder_inclusion_costs',
  BACKUP: 'bidbuilder_backup_v2',
  LAST_SYNC: 'bidbuilder_last_sync',
  USER_DATA: 'bidbuilder_user_data_'  // Prefix for user-specific data
};

// Helper to get current user ID
const getCurrentUserId = (): string => {
  try {
    const authData = localStorage.getItem('auth_user');
    if (authData) {
      const user = JSON.parse(authData);
      return user.id || 'default';
    }
  } catch (error) {
    console.error('Error getting current user:', error);
  }
  return 'default';
};

// Helper functions for localStorage with error handling and user isolation
const getLocalStorage = <T>(key: string, userSpecific: boolean = false): T[] => {
  try {
    const storageKey = userSpecific ? `${STORAGE_KEYS.USER_DATA}${getCurrentUserId()}_${key}` : key;
    const data = localStorage.getItem(storageKey);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
    // Try to recover from backup
    try {
      const backup = localStorage.getItem(STORAGE_KEYS.BACKUP);
      if (backup) {
        const backupData = JSON.parse(backup);
        if (backupData[key]) {
          console.log(`Recovered data from backup for key "${key}"`);
          return backupData[key];
        }
      }
    } catch (backupError) {
      console.error('Backup recovery failed:', backupError);
    }
    return [];
  }
};

const setLocalStorage = <T>(key: string, data: T[], userSpecific: boolean = false): void => {
  try {
    const storageKey = userSpecific ? `${STORAGE_KEYS.USER_DATA}${getCurrentUserId()}_${key}` : key;
    localStorage.setItem(storageKey, JSON.stringify(data));
    
    // Create backup of all critical data
    try {
      const backup = {
        [STORAGE_KEYS.PROPOSALS]: getLocalStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS, false),
        [STORAGE_KEYS.ADMIN_COSTS]: getLocalStorage<AdminCosts>(STORAGE_KEYS.ADMIN_COSTS, false),
        [STORAGE_KEYS.INCLUSION_COSTS]: getLocalStorage<InclusionCosts>(STORAGE_KEYS.INCLUSION_COSTS, false),
        timestamp: new Date().toISOString(),
        userId: getCurrentUserId()
      };
      localStorage.setItem(STORAGE_KEYS.BACKUP, JSON.stringify(backup));
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (backupError) {
      console.warn('Backup creation failed:', backupError);
    }
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
    // Check if storage is full
    if (error instanceof DOMException && error.code === 22) {
      console.error('LocalStorage quota exceeded. Cleaning old data...');
      // Try to free up space by removing old proposals
      try {
        const proposals = getLocalStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS, false);
        // Keep only last 50 proposals
        const recent = proposals.slice(0, 50);
        const storageKey = userSpecific ? `${STORAGE_KEYS.USER_DATA}${getCurrentUserId()}_${key}` : key;
        localStorage.setItem(storageKey, JSON.stringify(recent));
      } catch (cleanError) {
        console.error('Failed to clean storage:', cleanError);
      }
    }
    throw error;
  }
};

export const storageService = {
  // Store a proposal submission
  saveProposal: async (proposal: ProposalSubmissionV2): Promise<string> => {
    const proposals = getLocalStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    const id = proposal.id || crypto.randomUUID();
    const proposalWithId = { ...proposal, id };
    
    const existingIndex = proposals.findIndex(p => p.id === id);
    if (existingIndex >= 0) {
      proposals[existingIndex] = proposalWithId;
    } else {
      proposals.push(proposalWithId);
    }
    
    setLocalStorage(STORAGE_KEYS.PROPOSALS, proposals);
    return id;
  },

  // Retrieve all proposals
  getProposals: async (): Promise<ProposalSubmissionV2[]> => {
    const proposals = getLocalStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    return proposals.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  },

  // Store admin costs configuration
  saveAdminCosts: async (costs: AdminCosts): Promise<void> => {
    setLocalStorage(STORAGE_KEYS.ADMIN_COSTS, [costs]);
  },

  // Retrieve admin costs configuration
  getAdminCosts: async (): Promise<AdminCosts | null> => {
    const costs = getLocalStorage<AdminCosts>(STORAGE_KEYS.ADMIN_COSTS);
    return costs[0] || null;
  },

  // Store inclusion costs configuration
  saveInclusionCosts: async (costs: InclusionCosts): Promise<void> => {
    setLocalStorage(STORAGE_KEYS.INCLUSION_COSTS, [costs]);
  },

  // Retrieve inclusion costs configuration
  getInclusionCosts: async (): Promise<InclusionCosts | null> => {
    const costs = getLocalStorage<InclusionCosts>(STORAGE_KEYS.INCLUSION_COSTS);
    return costs[0] || null;
  },

  // Delete a proposal
  deleteProposal: async (id: string): Promise<void> => {
    const proposals = getLocalStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    const filtered = proposals.filter(p => p.id !== id);
    setLocalStorage(STORAGE_KEYS.PROPOSALS, filtered);
  }
};