import { adminServiceV2 } from "@/services/adminServiceV2";
import { EventDetails, EventEquipmentItem } from "@/types/event";

interface EventSettings {
  staffCosts: {
    doctor: number;
    paramedic: number;
    nurse: number;
    emergencyTechnician: number;
    supportStaff: number;
  };
  equipment: EventEquipmentItem[];
}

const getDefaultEventSettings = (): EventSettings => ({
  staffCosts: {
    doctor: 5000,
    paramedic: 3000,
    nurse: 2500,
    emergencyTechnician: 2000,
    supportStaff: 1000
  },
  equipment: [
    { id: "stretcher", name: "Stretcher", cost: 1000 },
    { id: "oxygen", name: "Oxygen Cylinder", cost: 500 },
    { id: "defibrillator", name: "Defibrillator", cost: 2000 },
    { id: "ventilator", name: "Ventilator", cost: 3000 },
    { id: "wheelchair", name: "Wheelchair", cost: 500 },
    { id: "firstaid", name: "First Aid Kit", cost: 300 },
    { id: "monitor", name: "Cardiac Monitor", cost: 1500 },
    { id: "ivstand", name: "IV Stand", cost: 200 },
    { id: "medicines", name: "Medicines", cost: 1000 }
  ]
});

export const eventServiceV2 = {
  getSettings: () => {
    // In a real app, this would fetch from backend/localStorage
    return getDefaultEventSettings();
  },

  setSettings: (settings: EventSettings) => {
    // In a real app, this would save to backend/localStorage
    console.log('Saving event settings:', settings);
  }
};