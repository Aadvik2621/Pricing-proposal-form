import { VehicleQuantity, AdminCosts } from "@/types/proposal";

export const calculationService = {
  calculateExpectedRevenue: (
    vehiclesWithin: VehicleQuantity,
    vehiclesBeyond: VehicleQuantity,
    driverExperience: string,
    paramedicExperience: string,
    expectedUsage: string,
    costs: AdminCosts,
    driverCount: number,
    paramedicCount: number
  ): number => {
    let revenue = 0;

    // Calculate vehicle costs for within city limits
    revenue += vehiclesWithin.als * costs.vehicleCosts.within.als;
    revenue += vehiclesWithin.bls * costs.vehicleCosts.within.bls;
    revenue += vehiclesWithin.pt * costs.vehicleCosts.within.pt;

    // Calculate vehicle costs for beyond city limits
    revenue += vehiclesBeyond.als * costs.vehicleCosts.beyond.als;
    revenue += vehiclesBeyond.bls * costs.vehicleCosts.beyond.bls;
    revenue += vehiclesBeyond.pt * costs.vehicleCosts.beyond.pt;

    // Total vehicles count
    const totalVehicles =
      vehiclesWithin.als + vehiclesWithin.bls + vehiclesWithin.pt +
      vehiclesBeyond.als + vehiclesBeyond.bls + vehiclesBeyond.pt;

    // Calculate driver costs
    if (driverCount > 0 && driverExperience) {
      const driverCost = costs.experienceCosts.driver[driverExperience as keyof typeof costs.experienceCosts.driver];
      revenue += driverCount * driverCost;
    }

    // Calculate paramedic costs
    if (paramedicCount > 0 && paramedicExperience) {
      const paramedicCost = costs.experienceCosts.paramedic[paramedicExperience as keyof typeof costs.experienceCosts.paramedic];
      revenue += paramedicCount * paramedicCost;
    }

    // Calculate usage costs
    const usage = parseFloat(expectedUsage) || 0;
    revenue += usage * costs.usageRate;

    return Math.round(revenue);
  },

  calculateFinalRevenue: (expectedRevenue: number, discountPercent: string): number => {
    const discount = parseFloat(discountPercent) || 0;
    const discountAmount = (expectedRevenue * discount) / 100;
    return Math.round(expectedRevenue - discountAmount);
  },

  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  },
};
