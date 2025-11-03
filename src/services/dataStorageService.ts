/**
 * Data Storage Service
 * Handles persistent storage in data folder structure (simulated with localStorage prefix)
 * This service manages forms, comments, statuses, and notifications
 */

import { ProposalSubmissionV2 } from "@/types/proposalV2";

export interface AdminComment {
  id: string;
  proposalId: string;
  adminId: string;
  adminName: string;
  content: string;
  timestamp: string;
}

export interface ProposalStatus {
  proposalId: string;
  status: "pending" | "approved" | "rejected" | "on-hold" | "in-progress";
  updatedBy: string;
  updatedAt: string;
}

export interface UserNotification {
  id: string;
  userId: string;
  proposalId: string;
  type: "comment" | "status_change" | "form_update";
  title: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  data?: {
    status?: string;
    comment?: string;
  };
}

const STORAGE_PREFIX = "data_";
const STORAGE_KEYS = {
  PROPOSALS: `${STORAGE_PREFIX}proposals`,
  COMMENTS: `${STORAGE_PREFIX}comments`,
  STATUSES: `${STORAGE_PREFIX}statuses`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
};

// Helper functions for safe localStorage operations
const getFromStorage = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading from storage key "${key}":`, error);
    return [];
  }
};

const saveToStorage = <T>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to storage key "${key}":`, error);
    throw error;
  }
};

export const dataStorageService = {
  // ==================== PROPOSALS ====================
  
  saveProposal(proposal: ProposalSubmissionV2): void {
    const proposals = getFromStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    const existingIndex = proposals.findIndex(p => p.id === proposal.id);
    
    if (existingIndex >= 0) {
      proposals[existingIndex] = proposal;
    } else {
      proposals.push(proposal);
    }
    
    saveToStorage(STORAGE_KEYS.PROPOSALS, proposals);
  },

  getProposal(proposalId: string): ProposalSubmissionV2 | null {
    const proposals = getFromStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    return proposals.find(p => p.id === proposalId) || null;
  },

  getAllProposals(): ProposalSubmissionV2[] {
    return getFromStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
  },

  getProposalsByUser(userId: string): ProposalSubmissionV2[] {
    const proposals = getFromStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    return proposals.filter(p => p.userId === userId);
  },

  deleteProposal(proposalId: string): void {
    const proposals = getFromStorage<ProposalSubmissionV2>(STORAGE_KEYS.PROPOSALS);
    const filtered = proposals.filter(p => p.id !== proposalId);
    saveToStorage(STORAGE_KEYS.PROPOSALS, filtered);
    
    // Clean up related comments and notifications
    this.deleteCommentsByProposal(proposalId);
    this.deleteNotificationsByProposal(proposalId);
  },

  // ==================== COMMENTS ====================
  
  addComment(comment: AdminComment): void {
    const comments = getFromStorage<AdminComment>(STORAGE_KEYS.COMMENTS);
    comments.push(comment);
    saveToStorage(STORAGE_KEYS.COMMENTS, comments);
  },

  getComments(proposalId: string): AdminComment[] {
    const comments = getFromStorage<AdminComment>(STORAGE_KEYS.COMMENTS);
    return comments.filter(c => c.proposalId === proposalId);
  },

  getAllComments(): AdminComment[] {
    return getFromStorage<AdminComment>(STORAGE_KEYS.COMMENTS);
  },

  deleteCommentsByProposal(proposalId: string): void {
    const comments = getFromStorage<AdminComment>(STORAGE_KEYS.COMMENTS);
    const filtered = comments.filter(c => c.proposalId !== proposalId);
    saveToStorage(STORAGE_KEYS.COMMENTS, filtered);
  },

  // ==================== STATUSES ====================
  
  updateStatus(statusData: ProposalStatus): void {
    const statuses = getFromStorage<ProposalStatus>(STORAGE_KEYS.STATUSES);
    const existingIndex = statuses.findIndex(s => s.proposalId === statusData.proposalId);
    
    if (existingIndex >= 0) {
      statuses[existingIndex] = statusData;
    } else {
      statuses.push(statusData);
    }
    
    saveToStorage(STORAGE_KEYS.STATUSES, statuses);
    
    // Update the proposal status as well
    const proposal = this.getProposal(statusData.proposalId);
    if (proposal) {
      proposal.status = statusData.status;
      this.saveProposal(proposal);
    }
  },

  getStatus(proposalId: string): ProposalStatus | null {
    const statuses = getFromStorage<ProposalStatus>(STORAGE_KEYS.STATUSES);
    return statuses.find(s => s.proposalId === proposalId) || null;
  },

  getAllStatuses(): ProposalStatus[] {
    return getFromStorage<ProposalStatus>(STORAGE_KEYS.STATUSES);
  },

  // ==================== NOTIFICATIONS ====================
  
  addNotification(notification: UserNotification): void {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    notifications.push(notification);
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  },

  getNotifications(userId: string): UserNotification[] {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  getUnreadNotifications(userId: string): UserNotification[] {
    return this.getNotifications(userId).filter(n => !n.isRead);
  },

  markNotificationAsRead(notificationId: string): void {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    const notification = notifications.find(n => n.id === notificationId);
    
    if (notification) {
      notification.isRead = true;
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
    }
  },

  markAllNotificationsAsRead(userId: string): void {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    notifications.forEach(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  },

  deleteNotification(notificationId: string): void {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    const filtered = notifications.filter(n => n.id !== notificationId);
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, filtered);
  },

  deleteNotificationsByProposal(proposalId: string): void {
    const notifications = getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS);
    const filtered = notifications.filter(n => n.proposalId !== proposalId);
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, filtered);
  },

  // ==================== UTILITY ====================
  
  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },

  exportData(): Record<string, any> {
    return {
      proposals: this.getAllProposals(),
      comments: this.getAllComments(),
      statuses: this.getAllStatuses(),
      notifications: getFromStorage<UserNotification>(STORAGE_KEYS.NOTIFICATIONS),
    };
  },

  importData(data: Record<string, any>): void {
    if (data.proposals) {
      saveToStorage(STORAGE_KEYS.PROPOSALS, data.proposals);
    }
    if (data.comments) {
      saveToStorage(STORAGE_KEYS.COMMENTS, data.comments);
    }
    if (data.statuses) {
      saveToStorage(STORAGE_KEYS.STATUSES, data.statuses);
    }
    if (data.notifications) {
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, data.notifications);
    }
  },
};
