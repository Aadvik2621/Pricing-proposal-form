export interface VehicleQuantity {
  bls: number;
  als: number;
  pt: number;
}

export interface SiteData {
  id: string;
  siteName: string;
  state: string;
  cities: string[];
  city: string;
  otherCity?: string;
  
  // Vehicles
  vehiclesWithin: VehicleQuantity;
  vehiclesBeyond: VehicleQuantity;
  
  // Staffing
  driversIncluded: boolean;
  driverCount: number;
  driverExperience: string;
  paramedicsIncluded: boolean;
  paramedicCount: number;
  paramedicExperience: string;
  
  // Billing
  indicativeStartMonth: string;
  billingPattern: string;
  expectedUsageKm?: number;
  expectedTripsPerMonth?: number;
  
  // Inclusions
  dieselIncluded: boolean;
  maintenanceIncluded: boolean;
  otherInclusions: string;
  
  // Additional Information
  specialRequirements: string;
  
  // Calculated
  monthlyRevenue: number;  // Monthly revenue for the site
  // Optional contract duration in months (site specific)
  contractDuration?: string;
  // Optional total contract revenue (monthlyRevenue * contractDuration)
  totalContractRevenue?: number;
}

export interface InclusionCosts {
  dieselPricePerKm: number;
  maintenancePrice: number;
  perTripCost: number;
  perActivityCost: number;
}
