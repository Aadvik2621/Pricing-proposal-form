import { AdminSettings, AdminCosts } from "@/types/proposal";

const STORAGE_KEY = "proposal_admin_settings";

const defaultCosts: AdminCosts = {
  vehicleCosts: {
    within: { als: 60000, bls: 50000, pt: 40000 },
    beyond: { als: 70000, bls: 60000, pt: 50000 },
  },
  experienceCosts: {
    driver: { "0-2": 5000, "2-5": 8000, "5+": 12000 },
    paramedic: { "0-2": 3000, "2-5": 6000, "5+": 10000 },
  },
  usageRate: 20,
};

const defaultSettings: AdminSettings = {
  costs: defaultCosts,
  allowedEmails: [],
  googleSheetUrl: "",
};

export const adminService = {
  getSettings: (): AdminSettings => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultSettings;
  },

  saveSettings: (settings: AdminSettings): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  },

  updateCosts: (costs: AdminCosts): void => {
    const settings = adminService.getSettings();
    settings.costs = costs;
    adminService.saveSettings(settings);
  },

  updateAllowedEmails: (emails: string[]): void => {
    const settings = adminService.getSettings();
    settings.allowedEmails = emails;
    adminService.saveSettings(settings);
  },

  updateGoogleSheetUrl: (url: string): void => {
    const settings = adminService.getSettings();
    settings.googleSheetUrl = url;
    adminService.saveSettings(settings);
  },

  isEmailAllowed: (email: string): boolean => {
    const settings = adminService.getSettings();
    if (settings.allowedEmails.length === 0) return true; // No restriction if list is empty
    return settings.allowedEmails.includes(email.toLowerCase().trim());
  },
};
