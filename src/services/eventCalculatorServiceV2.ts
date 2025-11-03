/**
 * This service is deprecated as financial calculations have been removed.
 * The service exists only to maintain compatibility with existing code.
 */
import { EventDetails, EventConfig } from '@/types/event';

export const eventCalculatorServiceV2 = {
  /**
   * Calculate event estimate using per-day costs from EventConfig.
   * Formula:
   *  Total Vehicle Cost = Σ (Vehicle Cost/Day × Count × Total Days)
   *  Total Staff Cost = Σ (Staff Cost/Day × Count × Total Days)
   *  Total Equipment Cost = Σ (Equipment Cost/Day × Quantity × Total Days)
   *  Subtotal = Vehicle + Staff + Equipment
   *  Discount (percent) applied on Subtotal
   *  Final Price = Subtotal - DiscountAmount
   */
  calculateEventEstimate: (
    event: EventDetails,
    config: EventConfig,
    discountPercent?: string
  ) => {
    const totalDays = event.dates?.totalDays || 0;

    const breakdown: { label: string; value: number }[] = [];
    let vehicleTotal = 0;
    let staffTotal = 0;
    let equipmentTotal = 0;

    // Vehicles: config.vehicleCosts is an array of { type, costPerDay }
    for (const req of event.ambulanceRequirements) {
      const cfg = config.vehicleCosts.find((v) => v.type === req.type);
      const costPerDay = cfg ? cfg.costPerDay : 0;
      const value = req.count * costPerDay * totalDays;
      if (value) {
        breakdown.push({ label: `${req.type} x ${req.count} x ${totalDays} day(s)`, value });
        vehicleTotal += value;
      }
    }

    // Staff type mapping: staffRequirements uses plurals, config uses singular
    const staffTypeMap: Record<keyof typeof event.staffRequirements, string> = {
      drivers: 'driver',
      paramedics: 'paramedic',
      doctors: 'doctor',
      nurses: 'nurse'
    };

    // Staff: config.staffCosts is an array of { type, costPerDay }
    for (const [reqKey, count] of Object.entries(event.staffRequirements)) {
      if (!count || count <= 0) continue;
      
      const cfgType = staffTypeMap[reqKey as keyof typeof event.staffRequirements];
      if (!cfgType) continue; // skip unknown staff types
      
      const cfg = config.staffCosts.find(c => c.type === cfgType);
      const costPerDay = cfg ? cfg.costPerDay : 0;
      const value = count * costPerDay * totalDays;
      
      if (value) {
        // Capitalize first letter for display
        const label = reqKey.charAt(0).toUpperCase() + reqKey.slice(1, -1);
        breakdown.push({ label: `${label} x ${count} x ${totalDays} day(s)`, value });
        staffTotal += value;
      }
    }

    // Equipment: config.equipment array contains items with id and costPerDay
    for (const [id, selected] of Object.entries(event.selectedEquipment || {})) {
      if (!selected) continue;
      const eq = config.equipment.find((e) => e.id === id);
      if (!eq) continue;
      const qty = 1; // UI currently supports selection only (quantity = 1)
      const value = (eq.costPerDay || 0) * qty * totalDays;
      if (value) {
        breakdown.push({ label: `${eq.name} x ${totalDays} day(s)`, value });
        equipmentTotal += value;
      }
    }

    const subtotal = Math.round(vehicleTotal + staffTotal + equipmentTotal);
    const discountNum = parseFloat(discountPercent || event.discountPercent || '0') || 0;
    const discountAmount = Math.round((subtotal * discountNum) / 100);
    const finalPrice = Math.round(subtotal - discountAmount);

    return {
      breakdown,
      vehicleTotal: Math.round(vehicleTotal),
      staffTotal: Math.round(staffTotal),
      equipmentTotal: Math.round(equipmentTotal),
      subtotal,
      discountPercent: discountNum,
      discountAmount,
      finalPrice,
      totalDays,
    };
  },

  formatCurrency: (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  },
};