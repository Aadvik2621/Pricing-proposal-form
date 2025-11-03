import { ProposalFormData } from "@/types/proposal";

const STORAGE_KEY = "proposal_submissions";

export interface ProposalSubmission extends ProposalFormData {
  id: string;
  submittedAt: string;
  status: "submitted" | "reviewed" | "approved" | "rejected";
}

export const submissionService = {
  submitToGoogleSheets: async (data: ProposalFormData, googleSheetUrl: string): Promise<boolean> => {
    if (!googleSheetUrl) {
      console.warn("No Google Sheet URL configured");
      return false;
    }

    try {
      const response = await fetch(googleSheetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      // Note: with 'no-cors', we can't read the response, so we assume success
      return true;
    } catch (error) {
      console.error("Error submitting to Google Sheets:", error);
      return false;
    }
  },

  saveLocally: (data: ProposalFormData): ProposalSubmission => {
    const submissions = submissionService.getAllSubmissions();
    const submission: ProposalSubmission = {
      ...data,
      id: crypto.randomUUID(),
      submittedAt: new Date().toISOString(),
      status: "submitted",
    };

    submissions.push(submission);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    return submission;
  },

  getAllSubmissions: (): ProposalSubmission[] => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  getSubmissionById: (id: string): ProposalSubmission | null => {
    try {
      const submissions = submissionService.getAllSubmissions();
      return submissions.find((s) => s.id === id) || null;
    } catch (error) {
      console.error('Error fetching submission by id:', error);
      return null;
    }
  },

  updateSubmissionStatus: (id: string, status: ProposalSubmission["status"]): void => {
    const submissions = submissionService.getAllSubmissions();
    const index = submissions.findIndex((s) => s.id === id);
    if (index !== -1) {
      submissions[index].status = status;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    }
  },

  deleteSubmission: (id: string): void => {
    const submissions = submissionService.getAllSubmissions();
    const filtered = submissions.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },
};
