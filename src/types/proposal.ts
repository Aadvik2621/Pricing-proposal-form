export interface StateCity {
  state: string;
  cities: string[];
  otherCity?: string;
}

export interface VehicleQuantity {
  bls: number;
  als: number;
  pt: number;
}

export interface AdminCosts {
  vehicleCosts: {
    within: {
      als: number;
      bls: number;
      pt: number;
    };
    beyond: {
      als: number;
      bls: number;
      pt: number;
    };
  };
  experienceCosts: {
    driver: {
      "0-2": number;
      "2-5": number;
      "5+": number;
    };
    paramedic: {
      "0-2": number;
      "2-5": number;
      "5+": number;
    };
  };
  usageRate: number;
}

export interface ProposalFormData {
  preparedBy: string;
  email: string;
  customerName: string;
  customerSegment: string;
  requirementType: string;
  locations: StateCity[];
  vehicleCondition: string;
  vehiclesWithin: VehicleQuantity;
  vehiclesBeyond: VehicleQuantity;
  driversIncluded: boolean;
  driverCount: number;
  driverExperience: string;
  paramedicsIncluded: boolean;
  paramedicCount: number;
  paramedicExperience: string;
  indicativeStartMonth: string;
  specialRequirements: string;
  billingPattern: string;
  expectedUsage: string;
  expectedRevenue: string;
  otherRevenue: string;
  discount: string;
  finalRevenue: string;
  contractDuration: string;
  dieselIncluded: boolean;
  maintenanceIncluded: boolean;
  otherInclusion: string;
  termsOfPayment: string;
  riskFactors: string;
}

export interface AdminSettings {
  costs: AdminCosts;
  allowedEmails: string[];
  googleSheetUrl: string;
  // Rate per person for Medu Alert product (INR)
  meduAlertRatePerPerson?: number;
  // Medu Clinic admin configuration
  meduClinic?: {
    doctorCostPerShift?: number;
    nurseCostPerShift?: number;
    equipment?: { name: string; cost: number }[];
  };
}
