export type AmbulanceType = "BLS" | "ALS" | "PT";

export interface AmbulanceRequirement {
  type: AmbulanceType;
  count: number;
}

export interface DateRange {
  fromDate: string;
  toDate: string;
  totalDays: number;
}

export interface EventDetails {
  eventName: string;
  contactPersonName: string;
  contactPersonPhone: string;
  organizerName: string;
  eventDate: string;
  location: {
    state: string;
    city: string;
    area: string;
  };
  dates: DateRange;
  ambulanceRequirements: AmbulanceRequirement[];
  staffRequirements: {
    drivers: number;
    paramedics: number;
    doctors: number;
    nurses: number;
  };
  selectedEquipment: { [key: string]: boolean };
  // Optional event-level discount (percentage as string, e.g. "10")
  discountPercent?: string;
  // No financial calculations stored in event details
}

export interface VehicleCostConfig {
  type: AmbulanceType;
  costPerDay: number;
}

export interface StaffCostConfig {
  type: "driver" | "paramedic" | "doctor" | "nurse";
  costPerDay: number;
}

export interface EventEquipmentItem {
  id: string;
  name: string;
  costPerDay: number;
  isActive: boolean;
}

export interface EventConfig {
  vehicleCosts: VehicleCostConfig[];
  staffCosts: StaffCostConfig[];
  equipment: EventEquipmentItem[];
  taxPercent: number;
}