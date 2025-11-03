import { ProposalSubmissionV2 } from '@/types/proposalV2';
import { AdminCosts } from '@/types/proposal';
import { InclusionCosts } from '@/types/site';

const DB_NAME = 'bidbuilder_db';
const DB_VERSION = 1;

class IndexedDBStorage {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    if (this.db) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores if they don't exist
        if (!db.objectStoreNames.contains('proposals')) {
          db.createObjectStore('proposals', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('configs')) {
          db.createObjectStore('configs', { keyPath: 'id' });
        }
      };
    });
  }

  async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    await this.init();
    const transaction = this.db!.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  async storeItem<T>(storeName: string, item: T, key?: string): Promise<void> {
    const store = await this.getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(key ? { ...item, id: key } : item);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getItem<T>(storeName: string, key: string): Promise<T | null> {
    const store = await this.getStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getAllItems<T>(storeName: string): Promise<T[]> {
    const store = await this.getStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async deleteItem(storeName: string, key: string): Promise<void> {
    const store = await this.getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.delete(key);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

const dbStorage = new IndexedDBStorage();

export const storageService = {
  // Store a proposal submission
  saveProposal: async (proposal: ProposalSubmissionV2): Promise<string> => {
    const id = proposal.id || crypto.randomUUID();
    const proposalWithId = { ...proposal, id };
    await dbStorage.storeItem('proposals', proposalWithId);
    return id;
  },

  // Retrieve all proposals
  getProposals: async (): Promise<ProposalSubmissionV2[]> => {
    const proposals = await dbStorage.getAllItems<ProposalSubmissionV2>('proposals');
    return proposals.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  },

  // Store admin costs configuration
  saveAdminCosts: async (costs: AdminCosts): Promise<void> => {
    await dbStorage.storeItem('configs', costs, 'admin_costs');
  },

  // Retrieve admin costs configuration
  getAdminCosts: async (): Promise<AdminCosts | null> => {
    return await dbStorage.getItem<AdminCosts>('configs', 'admin_costs');
  },

  // Store inclusion costs configuration
  saveInclusionCosts: async (costs: InclusionCosts): Promise<void> => {
    await dbStorage.storeItem('configs', costs, 'inclusion_costs');
  },

  // Retrieve inclusion costs configuration
  getInclusionCosts: async (): Promise<InclusionCosts | null> => {
    return await dbStorage.getItem<InclusionCosts>('configs', 'inclusion_costs');
  },

  // Delete a proposal
  deleteProposal: async (id: string): Promise<void> => {
    await dbStorage.deleteItem('proposals', id);
  }
};