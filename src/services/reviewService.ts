/**
 * Review Service
 * Manages the admin-user review workflow including comments, status updates, and notifications
 */

import { dataStorageService, AdminComment, ProposalStatus, UserNotification } from "./dataStorageService";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { storageService } from "./storageServiceV2";

export type ReviewStatus = "pending" | "approved" | "rejected" | "on-hold" | "in-progress";

export interface ReviewData {
  proposalId: string;
  status?: ReviewStatus;
  comment?: string;
  adminId: string;
  adminName: string;
}

class ReviewService {
  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Helper method to get all proposals from all storage locations
   */
  private async getAllProposalsFromAllStorage(): Promise<ProposalSubmissionV2[]> {
    try {
      // Get from data storage
      const dataStorageProposals = dataStorageService.getAllProposals();
      
      // Get from regular storage (storageService)
      const regularStorageProposals = await storageService.getProposals();
      
      // Combine both, avoiding duplicates
      const allProposals = [...dataStorageProposals];
      const existingIds = new Set(dataStorageProposals.map(p => p.id));
      
      for (const proposal of regularStorageProposals) {
        if (!existingIds.has(proposal.id)) {
          allProposals.push(proposal);
        }
      }
      
      return allProposals;
    } catch (error) {
      console.error("Error getting proposals from storage:", error);
      return [];
    }
  }

  /**
   * Add a comment to a proposal and notify the user
   */
  async addComment(data: ReviewData): Promise<void> {
    if (!data.comment || !data.comment.trim()) {
      throw new Error("Comment content is required");
    }

    let proposal = dataStorageService.getProposal(data.proposalId);
    
    // If proposal not found in data storage, try to get it from regular storage
    if (!proposal) {
      const allProposals = await this.getAllProposalsFromAllStorage();
      proposal = allProposals.find(p => p.id === data.proposalId) || null;
      
      if (!proposal) {
        console.error(`Proposal not found: ${data.proposalId}`);
        throw new Error("Proposal not found");
      }
      
      // Save it to data storage for future reference
      dataStorageService.saveProposal(proposal);
    }

    const comment: AdminComment = {
      id: this.generateId(),
      proposalId: data.proposalId,
      adminId: data.adminId,
      adminName: data.adminName,
      content: data.comment.trim(),
      timestamp: new Date().toISOString(),
    };

    // Save comment
    dataStorageService.addComment(comment);

    // Create notification for user
    const notification: UserNotification = {
      id: this.generateId(),
      userId: proposal.userId,
      proposalId: data.proposalId,
      type: "comment",
      title: "New Admin Comment",
      message: `${data.adminName} commented on your proposal: "${proposal.customerName || 'Untitled'}"`,
      isRead: false,
      timestamp: new Date().toISOString(),
      data: {
        comment: data.comment.trim(),
      },
    };

    dataStorageService.addNotification(notification);
  }

  /**
   * Update proposal status and notify the user
   */
  async updateStatus(data: ReviewData): Promise<void> {
    if (!data.status) {
      throw new Error("Status is required");
    }

    let proposal = dataStorageService.getProposal(data.proposalId);
    
    // If proposal not found in data storage, try to get it from regular storage
    if (!proposal) {
      const allProposals = await this.getAllProposalsFromAllStorage();
      proposal = allProposals.find(p => p.id === data.proposalId) || null;
      
      if (!proposal) {
        console.error(`Proposal not found: ${data.proposalId}`);
        throw new Error("Proposal not found");
      }
      
      // Save it to data storage for future reference
      dataStorageService.saveProposal(proposal);
    }

    const statusData: ProposalStatus = {
      proposalId: data.proposalId,
      status: data.status,
      updatedBy: data.adminName,
      updatedAt: new Date().toISOString(),
    };

    // Save status
    dataStorageService.updateStatus(statusData);

    // Create notification for user
    const statusLabels: Record<ReviewStatus, string> = {
      pending: "Pending Review",
      approved: "Approved",
      rejected: "Rejected",
      "on-hold": "On Hold",
      "in-progress": "In Progress",
    };

    const notification: UserNotification = {
      id: this.generateId(),
      userId: proposal.userId,
      proposalId: data.proposalId,
      type: "status_change",
      title: `Status Updated: ${statusLabels[data.status]}`,
      message: `Your proposal "${proposal.customerName || 'Untitled'}" status has been changed to ${statusLabels[data.status]}`,
      isRead: false,
      timestamp: new Date().toISOString(),
      data: {
        status: data.status,
      },
    };

    dataStorageService.addNotification(notification);
  }

  /**
   * Add comment and update status in one action
   */
  async reviewProposal(data: ReviewData): Promise<void> {
    const proposal = dataStorageService.getProposal(data.proposalId);
    if (!proposal) {
      throw new Error("Proposal not found");
    }

    // Update status if provided
    if (data.status) {
      await this.updateStatus(data);
    }

    // Add comment if provided
    if (data.comment && data.comment.trim()) {
      await this.addComment(data);
    }
  }

  /**
   * Get all comments for a proposal
   */
  getProposalComments(proposalId: string): AdminComment[] {
    return dataStorageService.getComments(proposalId);
  }

  /**
   * Get proposal status
   */
  getProposalStatus(proposalId: string): ProposalStatus | null {
    return dataStorageService.getStatus(proposalId);
  }

  /**
   * Get all proposals with their review data
   */
  getAllProposalsWithReviews(): Array<ProposalSubmissionV2 & { reviewComments: AdminComment[]; reviewStatus: ProposalStatus | null }> {
    const proposals = dataStorageService.getAllProposals();
    return proposals.map(proposal => ({
      ...proposal,
      reviewComments: this.getProposalComments(proposal.id),
      reviewStatus: this.getProposalStatus(proposal.id),
    }));
  }

  /**
   * Get user's proposals with review data
   */
  getUserProposalsWithReviews(userId: string): Array<ProposalSubmissionV2 & { reviewComments: AdminComment[]; reviewStatus: ProposalStatus | null }> {
    const proposals = dataStorageService.getProposalsByUser(userId);
    return proposals.map(proposal => ({
      ...proposal,
      reviewComments: this.getProposalComments(proposal.id),
      reviewStatus: this.getProposalStatus(proposal.id),
    }));
  }

  /**
   * Check if user can edit a proposal
   * User can edit if status is not "approved" or "rejected"
   */
  canUserEdit(proposalId: string): boolean {
    const status = this.getProposalStatus(proposalId);
    if (!status) return true; // New proposals can be edited
    return status.status !== "approved" && status.status !== "rejected";
  }

  /**
   * Get notifications for a user
   */
  getUserNotifications(userId: string): UserNotification[] {
    return dataStorageService.getNotifications(userId);
  }

  /**
   * Get unread notifications count
   */
  getUnreadCount(userId: string): number {
    return dataStorageService.getUnreadNotifications(userId).length;
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): void {
    dataStorageService.markNotificationAsRead(notificationId);
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(userId: string): void {
    dataStorageService.markAllNotificationsAsRead(userId);
  }

  /**
   * Delete a notification
   */
  deleteNotification(notificationId: string): void {
    dataStorageService.deleteNotification(notificationId);
  }

  /**
   * Submit a new proposal (sets initial pending status)
   */
  async submitProposal(proposal: ProposalSubmissionV2): Promise<void> {
    // Set initial status to pending
    (proposal as any).status = "pending";
    
    // Save proposal
    dataStorageService.saveProposal(proposal);

    // Create initial status record
    const statusData: ProposalStatus = {
      proposalId: proposal.id,
      status: "pending",
      updatedBy: "System",
      updatedAt: new Date().toISOString(),
    };

    dataStorageService.updateStatus(statusData);
  }

  /**
   * Resubmit an edited proposal
   */
  async resubmitProposal(proposal: ProposalSubmissionV2, userId: string): Promise<void> {
    if (!this.canUserEdit(proposal.id)) {
      throw new Error("Cannot edit approved or rejected proposals");
    }

    // Update status to pending review
    const statusData: ProposalStatus = {
      proposalId: proposal.id,
      status: "pending",
      updatedBy: "User Resubmission",
      updatedAt: new Date().toISOString(),
    };

    dataStorageService.updateStatus(statusData);
    
    // Save updated proposal
    (proposal as any).status = "pending";
    dataStorageService.saveProposal(proposal);

    // Notify admins (you can expand this to notify specific admin users)
    // For now, we'll just update the status
  }
}

export const reviewService = new ReviewService();
