export interface Comment {
  id: string;
  proposalId: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  content: string;
  createdAt: string;
}

export interface FormHistory {
  id: string;
  proposalId: string;
  userId: string;
  timestamp: string;
  changes: {
    fieldName: string;
    oldValue: any;
    newValue: any;
  }[];
  status: "original" | "revised";
}

export type ProposalStatus = "submitted" | "reviewed" | "approved" | "rejected" | "revised" | "in-progress" | "on-hold";

export interface Notification {
  id: string;
  type: "comment" | "status_change" | "general";
  content: string;
  message?: string;
  timestamp: string;
  createdAt: string;
  isRead: boolean;
}

export interface AdminAction {
  id: string;
  proposalId: string;
  adminId: string;
  adminName: string;
  actionType: "status_change" | "comment";
  previousStatus?: ProposalStatus;
  newStatus?: ProposalStatus;
  comment?: string;
  timestamp: string;
}