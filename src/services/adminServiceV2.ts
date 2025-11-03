import { AdminSettings } from "@/types/proposal";
import { InclusionCosts } from "@/types/site";
import { EventConfig } from "@/types/event";

const SETTINGS_KEY = "admin_settings_v2";
const INCLUSION_COSTS_KEY = "inclusion_costs";
const EVENT_CONFIG_KEY = "event_config";

const DEFAULT_SETTINGS: AdminSettings = {
  costs: {
    vehicleCosts: {
      within: { als: 150000, bls: 120000, pt: 100000 },
      beyond: { als: 180000, bls: 150000, pt: 120000 },
    },
    experienceCosts: {
      driver: { "0-2": 20000, "2-5": 25000, "5+": 30000 },
      paramedic: { "0-2": 35000, "2-5": 45000, "5+": 55000 },
    },
    usageRate: 25,
  },
  allowedEmails: ["admin@demo.com", "user@demo.com"],
  googleSheetUrl: "",
  meduAlertRatePerPerson: 250, // default INR rate per person for Medu Alert
  meduClinic: {
    doctorCostPerShift: 2000,
    nurseCostPerShift: 1000,
    equipment: [],
  },
};

const DEFAULT_INCLUSION_COSTS: InclusionCosts = {
  dieselPricePerKm: 10,
  maintenancePrice: 5000,
  perTripCost: 500,
  perActivityCost: 10000,
};

const DEFAULT_EVENT_CONFIG: EventConfig = {
  vehicleCosts: [
    { type: "BLS", costPerDay: 12000 },
    { type: "ALS", costPerDay: 15000 },
    { type: "PT", costPerDay: 10000 },
  ],
  staffCosts: [
    { type: "driver", costPerDay: 1500 },
    { type: "paramedic", costPerDay: 2000 },
    { type: "doctor", costPerDay: 5000 },
    { type: "nurse", costPerDay: 2500 },
  ],
  equipment: [],
  taxPercent: 18,
};

export const adminServiceV2 = {
  getSettings: (): AdminSettings => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  },

  saveSettings: (settings: AdminSettings): void => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getInclusionCosts: (): InclusionCosts => {
    const stored = localStorage.getItem(INCLUSION_COSTS_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_INCLUSION_COSTS;
  },

  saveInclusionCosts: (costs: InclusionCosts): void => {
    localStorage.setItem(INCLUSION_COSTS_KEY, JSON.stringify(costs));
  },

  getEventConfig: (): EventConfig => {
    const stored = localStorage.getItem(EVENT_CONFIG_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_EVENT_CONFIG;
  },

  saveEventConfig: (config: EventConfig): void => {
    localStorage.setItem(EVENT_CONFIG_KEY, JSON.stringify(config));
  },

  isEmailAllowed: (email: string): boolean => {
    const settings = adminServiceV2.getSettings();
    return settings.allowedEmails.includes(email);
  },
};
