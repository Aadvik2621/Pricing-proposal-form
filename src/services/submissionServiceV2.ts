import { ProposalFormDataV2, ProposalSubmissionV2 } from "@/types/proposalV2";
import { Comment, FormHistory, AdminAction, ProposalStatus, Notification } from '@/types/comments';
import { storageService } from "./storageServiceV2";
import { dataStorageService } from "./dataStorageService";
import { reviewService } from "./reviewService";

class SubmissionService {
  private submissions: ProposalSubmissionV2[] = [];
  private notificationCallbacks: Set<(submission: ProposalSubmissionV2) => void> = new Set();
  private saveLocally: boolean = true;

  constructor() {
    // Defer loading submissions so we don't block the main thread during module import
    // We'll load lazily when data is requested. This prevents large synchronous
    // localStorage JSON.parse from freezing the UI during navigation.
    this.loadPromise = undefined;
  }

  private loadPromise?: Promise<void>;

  // Ensure submissions are loaded. We defer the actual load to the next macrotask
  // to avoid blocking the immediate UI (e.g., navigation). This is a minimal
  // mitigation — for very large datasets consider moving parsing to a WebWorker.
  private async ensureLoaded() {
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = new Promise<void>((resolve) => {
      // Defer to next macrotask
      setTimeout(async () => {
        try {
          await this.loadSubmissions();
        } catch (e) {
          console.error('Deferred loadSubmissions failed:', e);
        } finally {
          resolve();
        }
      }, 0);
    });
    return this.loadPromise;
  }

  private async loadSubmissions() {
    try {
      const saved = await storageService.getProposals();
      if (saved && Array.isArray(saved)) {
        this.submissions = saved;
      } else {
        this.submissions = [];
        console.warn('Invalid submissions data format, resetting to empty array');
      }
    } catch (error) {
      console.error('Error loading submissions:', error);
      this.submissions = [];
    }
  }

  private async saveSubmission(submission: ProposalSubmissionV2): Promise<void> {
    try {
      await storageService.saveProposal(submission);
      await this.loadSubmissions(); // Reload to get latest state
    } catch (error) {
      console.error('Error saving submission:', error);
      throw error;
    }
  }

  async submitToGoogleSheets(data: ProposalFormDataV2, googleSheetUrl: string): Promise<boolean> {
    if (!googleSheetUrl) {
      console.warn("No Google Sheet URL configured");
      return false;
    }

    try {
      await fetch(googleSheetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      return true;
    } catch (error) {
      console.error("Error submitting to Google Sheets:", error);
      return false;
    }
  }

  async submitProposal(data: ProposalFormDataV2, userId: string): Promise<ProposalSubmissionV2> {
    await this.ensureLoaded();
    const now = new Date().toISOString();
    const newSubmission: ProposalSubmissionV2 = {
      ...data,
      id: crypto.randomUUID(),
      userId,
      submittedAt: now,
      lastModified: now,
      status: 'submitted',
      comments: [],
      formHistory: [],
      adminActions: [],
      history: [{
        id: crypto.randomUUID(),
        proposalId: crypto.randomUUID(), // Will be updated after save
        userId,
        timestamp: now,
        changes: [],
        status: 'original'
      }],
      notifications: [],
      version: 1
    };

    await this.saveSubmission(newSubmission);
    
    // Initialize review status as pending
    await reviewService.submitProposal(newSubmission);
    
    this.notifySubscribers(newSubmission);
    return newSubmission;
  }

  async updateProposal(id: string, updates: Partial<ProposalSubmissionV2>): Promise<void> {
    await this.ensureLoaded();
    const submission = await this.getSubmission(id);
    if (!submission) throw new Error('Proposal not found');

    const now = new Date().toISOString();
    
    // Create form history entry
    const changes = Object.entries(updates).map(([key, value]) => ({
      fieldName: key,
      oldValue: submission[key as keyof ProposalSubmissionV2],
      newValue: value
    }));

    const historyEntry: FormHistory = {
      id: crypto.randomUUID(),
      proposalId: id,
      userId: submission.userId,
      timestamp: now,
      changes,
      status: 'revised'
    };

    const updatedSubmission = {
      ...submission,
      ...updates,
      lastModified: now,
      version: submission.version + 1,
      history: [...submission.history, historyEntry],
      status: 'revised' as ProposalStatus
    };

    await this.saveSubmission(updatedSubmission);
    this.notifySubscribers(updatedSubmission);
  }

  async addComment(proposalId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Promise<void> {
    await this.ensureLoaded();
    const submission = await this.getSubmission(proposalId);
    if (!submission) throw new Error('Proposal not found');

    const now = new Date().toISOString();
    const newComment: Comment = {
      ...comment,
      id: crypto.randomUUID(),
      createdAt: now
    };

    const notification: Notification = {
      id: crypto.randomUUID(),
      type: 'comment' as const,
      content: `Admin ${comment.adminName} commented on your submission`,
      message: `Admin ${comment.adminName} commented on your submission`,
      timestamp: now,
      createdAt: now,
      isRead: false
    };

    const updatedSubmission = {
      ...submission,
      comments: [...submission.comments, newComment],
      notifications: [...submission.notifications, notification],
      lastModified: now
    };

    await this.saveSubmission(updatedSubmission);
    this.notifySubscribers(updatedSubmission);
  }

  async updateStatus(proposalId: string, newStatus: ProposalStatus, adminAction: Omit<AdminAction, 'id' | 'timestamp'>): Promise<void> {
    await this.ensureLoaded();
    const submission = await this.getSubmission(proposalId);
    if (!submission) throw new Error('Proposal not found');

    const now = new Date().toISOString();
    const action: AdminAction = {
      ...adminAction,
      id: crypto.randomUUID(),
      timestamp: now
    };

    const notification: Notification = {
      id: crypto.randomUUID(),
      type: 'status_change',
      content: `Admin ${adminAction.adminName} changed status to ${newStatus}`,
      message: `Admin ${adminAction.adminName} changed status to ${newStatus}`,
      timestamp: now,
      createdAt: now,
      isRead: false
    };

    const updatedSubmission = {
      ...submission,
      status: newStatus,
      adminActions: [...submission.adminActions, action],
      notifications: [...submission.notifications, notification],
      lastModified: now
    };

    await this.saveSubmission(updatedSubmission);
    this.notifySubscribers(updatedSubmission);
  }

  async getSubmission(id: string): Promise<ProposalSubmissionV2 | null> {
    try {
      await this.ensureLoaded();
      return this.submissions.find(s => s.id === id) || null;
    } catch (error) {
      console.error('Error fetching submission:', error);
      return null;
    }
  }

  async getAllSubmissions(): Promise<ProposalSubmissionV2[]> {
    try {
      await this.ensureLoaded();
      return [...this.submissions];
    } catch (error) {
      console.error('Error fetching all submissions:', error);
      return [];
    }
  }

  async getSubmissionsByEmail(email: string): Promise<ProposalSubmissionV2[]> {
    await this.ensureLoaded();
    return this.submissions.filter(s => s.email === email);
  }

  subscribeToUpdates(callback: (submission: ProposalSubmissionV2) => void) {
    this.notificationCallbacks.add(callback);
    return () => this.notificationCallbacks.delete(callback);
  }

  private notifySubscribers(submission: ProposalSubmissionV2) {
    this.notificationCallbacks.forEach(callback => callback(submission));
  }
}

export const submissionServiceV2 = new SubmissionService();