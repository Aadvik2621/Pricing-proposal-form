import { SiteData, VehicleQuantity, InclusionCosts } from "@/types/site";
import { AdminCosts } from "@/types/proposal";

export const calculationServiceV2 = {
  calculateSiteRevenue: (
    site: SiteData,
    adminCosts: AdminCosts,
    inclusionCosts: InclusionCosts
  ): { monthlyRevenue: number; totalContractRevenue?: number } => {
    let monthlyRevenue = 0;

    // Vehicle costs within city limits
    monthlyRevenue += site.vehiclesWithin.als * adminCosts.vehicleCosts.within.als;
    monthlyRevenue += site.vehiclesWithin.bls * adminCosts.vehicleCosts.within.bls;
    monthlyRevenue += site.vehiclesWithin.pt * adminCosts.vehicleCosts.within.pt;

    // Vehicle costs beyond city limits
    monthlyRevenue += site.vehiclesBeyond.als * adminCosts.vehicleCosts.beyond.als;
    monthlyRevenue += site.vehiclesBeyond.bls * adminCosts.vehicleCosts.beyond.bls;
    monthlyRevenue += site.vehiclesBeyond.pt * adminCosts.vehicleCosts.beyond.pt;

    // Driver costs
    if (site.driversIncluded && site.driverCount > 0) {
      const driverCost = adminCosts.experienceCosts.driver[site.driverExperience as keyof typeof adminCosts.experienceCosts.driver];
      monthlyRevenue += site.driverCount * driverCost;
    }

    // Paramedic costs
    if (site.paramedicsIncluded && site.paramedicCount > 0) {
      const paramedicCost = adminCosts.experienceCosts.paramedic[site.paramedicExperience as keyof typeof adminCosts.experienceCosts.paramedic];
      monthlyRevenue += site.paramedicCount * paramedicCost;
    }

    // Billing pattern specific costs
    if (site.billingPattern === "Per Kilometre" && site.expectedUsageKm) {
      monthlyRevenue += site.expectedUsageKm * adminCosts.usageRate;
      
      // Diesel cost if included
      if (site.dieselIncluded) {
        monthlyRevenue += site.expectedUsageKm * inclusionCosts.dieselPricePerKm;
      }
    }

    if (site.billingPattern === "Per Trip" && site.expectedTripsPerMonth) {
      monthlyRevenue += site.expectedTripsPerMonth * inclusionCosts.perTripCost;
    }

    if (site.billingPattern === "Per Activity") {
      monthlyRevenue += inclusionCosts.perActivityCost;
    }

    // Maintenance cost if included
    if (site.maintenanceIncluded) {
      monthlyRevenue += inclusionCosts.maintenancePrice;
    }

    // Round the monthly revenue
    monthlyRevenue = Math.round(monthlyRevenue);

    // Calculate total contract revenue if duration is specified
    let totalContractRevenue;
    if (site.contractDuration) {
      totalContractRevenue = monthlyRevenue * parseInt(site.contractDuration);
    }

    return {
      monthlyRevenue,
      totalContractRevenue
    };
  },

  calculateTotalRevenue: (
    sites: SiteData[],
    adminCosts: AdminCosts,
    inclusionCosts: InclusionCosts
  ): number => {
    return sites.reduce((total, site) => {
      const revenue = calculationServiceV2.calculateSiteRevenue(site, adminCosts, inclusionCosts);
      return total + revenue.monthlyRevenue;
    }, 0);
  },

  calculateFinalRevenue: (totalRevenue: number, discountPercent: string): { discountAmount: number; finalRevenue: number } => {
    const discount = parseFloat(discountPercent) || 0;
    const discountAmount = Math.round((totalRevenue * discount) / 100);
    const finalRevenue = totalRevenue - discountAmount;
    return { discountAmount, finalRevenue };
  },

  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  },

  // Returns a breakdown of how the site's revenue was composed so the UI
  // can display detailed calculations.
  calculateSiteBreakdown: (
    site: SiteData,
    adminCosts: AdminCosts,
    inclusionCosts: InclusionCosts
  ) => {
    const breakdown: { label: string; value: number }[] = [];
    let total = 0;

    const withinAls = site.vehiclesWithin.als * adminCosts.vehicleCosts.within.als;
    if (withinAls) {
      breakdown.push({ label: `Within - ALS x ${site.vehiclesWithin.als}`, value: withinAls });
      total += withinAls;
    }

    const withinBls = site.vehiclesWithin.bls * adminCosts.vehicleCosts.within.bls;
    if (withinBls) {
      breakdown.push({ label: `Within - BLS x ${site.vehiclesWithin.bls}`, value: withinBls });
      total += withinBls;
    }

    const withinPt = site.vehiclesWithin.pt * adminCosts.vehicleCosts.within.pt;
    if (withinPt) {
      breakdown.push({ label: `Within - PT x ${site.vehiclesWithin.pt}`, value: withinPt });
      total += withinPt;
    }

    const beyondAls = site.vehiclesBeyond.als * adminCosts.vehicleCosts.beyond.als;
    if (beyondAls) {
      breakdown.push({ label: `Beyond - ALS x ${site.vehiclesBeyond.als}`, value: beyondAls });
      total += beyondAls;
    }

    const beyondBls = site.vehiclesBeyond.bls * adminCosts.vehicleCosts.beyond.bls;
    if (beyondBls) {
      breakdown.push({ label: `Beyond - BLS x ${site.vehiclesBeyond.bls}`, value: beyondBls });
      total += beyondBls;
    }

    const beyondPt = site.vehiclesBeyond.pt * adminCosts.vehicleCosts.beyond.pt;
    if (beyondPt) {
      breakdown.push({ label: `Beyond - PT x ${site.vehiclesBeyond.pt}`, value: beyondPt });
      total += beyondPt;
    }

    if (site.driversIncluded && site.driverCount > 0) {
      const driverCost = adminCosts.experienceCosts.driver[site.driverExperience as keyof typeof adminCosts.experienceCosts.driver];
      const v = site.driverCount * driverCost;
      breakdown.push({ label: `Drivers (${site.driverExperience}) x ${site.driverCount}`, value: v });
      total += v;
    }

    if (site.paramedicsIncluded && site.paramedicCount > 0) {
      const paramedicCost = adminCosts.experienceCosts.paramedic[site.paramedicExperience as keyof typeof adminCosts.experienceCosts.paramedic];
      const v = site.paramedicCount * paramedicCost;
      breakdown.push({ label: `Paramedics (${site.paramedicExperience}) x ${site.paramedicCount}`, value: v });
      total += v;
    }

    if (site.billingPattern === "Per Kilometre" && site.expectedUsageKm) {
      const v = site.expectedUsageKm * adminCosts.usageRate;
      breakdown.push({ label: `Usage Km x ${site.expectedUsageKm}`, value: v });
      total += v;

      if (site.dieselIncluded) {
        const dv = site.expectedUsageKm * inclusionCosts.dieselPricePerKm;
        breakdown.push({ label: `Diesel per km x ${site.expectedUsageKm}`, value: dv });
        total += dv;
      }
    }

    if (site.billingPattern === "Per Trip" && site.expectedTripsPerMonth) {
      const v = site.expectedTripsPerMonth * inclusionCosts.perTripCost;
      breakdown.push({ label: `Per Trip x ${site.expectedTripsPerMonth}`, value: v });
      total += v;
    }

    if (site.billingPattern === "Per Activity") {
      breakdown.push({ label: `Per Activity`, value: inclusionCosts.perActivityCost });
      total += inclusionCosts.perActivityCost;
    }

    if (site.maintenanceIncluded) {
      breakdown.push({ label: `Maintenance`, value: inclusionCosts.maintenancePrice });
      total += inclusionCosts.maintenancePrice;
    }

    return { breakdown, total };
  },
};
