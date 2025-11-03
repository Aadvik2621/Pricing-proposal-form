import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminServiceV2 } from "@/services/adminServiceV2";
import statesCities from "@/data/statesCities";
import { Checkbox } from "@/components/ui/checkbox";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import { differenceInCalendarDays, differenceInMonths, addMonths, parseISO } from "date-fns";
import { ProposalFormDataV2 } from "@/types/proposalV2";

interface MeduClinicFormProps {
  meduClinic?: ProposalFormDataV2["meduClinic"];
  onUpdate: (updates: Partial<ProposalFormDataV2["meduClinic"]>) => void;
  errors?: any;
}

const MeduClinicForm: React.FC<MeduClinicFormProps> = ({ meduClinic, onUpdate }) => {
  const adminCfg = adminServiceV2.getSettings().meduClinic ?? { doctorCostPerShift: 0, nurseCostPerShift: 0, equipment: [] };

  // Frontend should only allow selecting admin-managed equipment. No local additions.

  useEffect(() => {
    // initialize meduClinic in parent if missing
    if (!meduClinic) {
      onUpdate({
        clientCompanyName: "",
        siteName: "",
        employeesAtSite: 0,
        contractStartDate: "",
        contractEndDate: "",
        contractDurationMonths: 0,
        numberOfShifts: 1,
        shifts: [{ doctorsPerShift: 0, nursesPerShift: 0 }],
        selectedEquipment: [],
        equipmentCostsSum: 0,
        discountPercent: 0,
        finalRevenue: 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // only admin-provided equipment is selectable in the frontend
  const combinedEquipment = adminCfg.equipment || [];

  const updateField = (updates: Partial<ProposalFormDataV2["meduClinic"]>) => {
    onUpdate(updates);
  };

  // frontend users cannot add equipment; admin manages the list in AdminPanel

  // calculation
  const doctorCost = adminCfg.doctorCostPerShift ?? 0;
  const nurseCost = adminCfg.nurseCostPerShift ?? 0;

  // compute contract duration (days and human-readable months+days)
  const computeContractDuration = (start?: string, end?: string) => {
    if (!start || !end) return { days: 0, human: "" };
    try {
      const s = parseISO(start);
      const e = parseISO(end);
      if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) return { days: 0, human: "" };
      const days = differenceInCalendarDays(e, s) + 1; // inclusive
      // compute months + days
      const months = differenceInMonths(e, s);
      const afterMonths = addMonths(s, months);
      const remainingDays = Math.max(0, differenceInCalendarDays(e, afterMonths) + 1);
      const human = `${months} month${months !== 1 ? "s" : ""}${remainingDays ? ` ${remainingDays} day${remainingDays !== 1 ? "s" : ""}` : ""}`.trim();
      return { days, human };
    } catch (err) {
      return { days: 0, human: "" };
    }
  };

  const equipmentCostSum = useMemo(() => {
    const sel = meduClinic?.selectedEquipment || [];
    return combinedEquipment
      .filter(e => sel.includes(e.name))
      .reduce((s, e) => s + (e.cost || 0), 0);
  }, [combinedEquipment, meduClinic?.selectedEquipment]);

  const staffingCost = useMemo(() => {
    // Sum doctors/nurses across all configured shifts (supports non-uniform per-shift values)
    const shifts = meduClinic?.shifts || [];
    const totalDoctorsPerDay = shifts.reduce((s, sh) => s + (sh.doctorsPerShift || 0), 0);
    const totalNursesPerDay = shifts.reduce((s, sh) => s + (sh.nursesPerShift || 0), 0);
    // compute contract days
    const { days } = computeContractDuration(meduClinic?.contractStartDate, meduClinic?.contractEndDate);
    // cost is per person per shift per day (admin rate is per shift)
    const doctorCostTotal = totalDoctorsPerDay * (meduClinic?.numberOfShifts || 1) * days * doctorCost;
    const nurseCostTotal = totalNursesPerDay * (meduClinic?.numberOfShifts || 1) * days * nurseCost;
    const cost = doctorCostTotal + nurseCostTotal;
    return { totalDoctorsPerDay, totalNursesPerDay, cost, doctorCostTotal, nurseCostTotal, days };
  }, [meduClinic, doctorCost, nurseCost]);

  const netBeforeDiscount = staffingCost.cost + equipmentCostSum; // equipment is one-time fee

  const discountAmount = ((meduClinic?.discountPercent || 0) / 100) * netBeforeDiscount;
  const finalRevenue = netBeforeDiscount - discountAmount;

  // keep parent updated for calculated values and computed durations
  useEffect(() => {
    const { days, human } = computeContractDuration(meduClinic?.contractStartDate, meduClinic?.contractEndDate);
    updateField({ equipmentCostsSum: equipmentCostSum, finalRevenue, contractDurationDays: days, contractDurationHuman: human });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [equipmentCostSum, finalRevenue, meduClinic?.contractStartDate, meduClinic?.contractEndDate]);

  const toggleEquipment = (name: string, checked: boolean) => {
    const sel = new Set(meduClinic?.selectedEquipment || []);
    if (checked) sel.add(name); else sel.delete(name);
    updateField({ selectedEquipment: Array.from(sel) });
  };

  // shift inputs - support up to 3 shifts
  const setNumberOfShifts = (n: number) => {
    const shifts = Array.from({ length: n }).map((_, i) => meduClinic?.shifts?.[i] ?? { doctorsPerShift: 0, nursesPerShift: 0 });
    updateField({ numberOfShifts: n, shifts });
  };

  const updateShift = (index: number, updates: { doctorsPerShift?: number; nursesPerShift?: number }) => {
    const shifts = [...(meduClinic?.shifts || [])];
    shifts[index] = { ...(shifts[index] || { doctorsPerShift: 0, nursesPerShift: 0 }), ...updates };
    updateField({ shifts });
  };

  return (
    <Card className="p-6 space-y-6 bg-gradient-to-br from-secondary/20 to-background border-2">
      <h3 className="text-xl font-bold text-primary">Medu Clinic Configuration</h3>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Client Company Name</Label>
          <Input value={meduClinic?.clientCompanyName || ""} onChange={(e) => updateField({ clientCompanyName: e.target.value })} />
        </div>

        {/* Site name field removed; location block below captures state/city/area */}

        <div className="space-y-2">
          <Label>Number of Employees at Site</Label>
          <Input type="number" min={0} value={meduClinic?.employeesAtSite || 0} onChange={(e) => updateField({ employeesAtSite: Number(e.target.value || 0) })} />
        </div>

        <div className="space-y-2">
          <Label>Contract Start Date</Label>
          <Input type="date" value={meduClinic?.contractStartDate || ""} onChange={(e) => updateField({ contractStartDate: e.target.value })} />
        </div>

        <div className="space-y-2">
          <Label>Contract End Date</Label>
          <Input type="date" value={meduClinic?.contractEndDate || ""} onChange={(e) => updateField({ contractEndDate: e.target.value })} />
        </div>

        <div className="space-y-2">
          <Label>Contract Duration</Label>
          <Input 
            readOnly 
            value={computeContractDuration(meduClinic?.contractStartDate, meduClinic?.contractEndDate).human || "Select dates"} 
            className="bg-muted"
            placeholder="Auto-calculated"
          />
        </div>
      </div>

      {/* Location selection (state -> cities -> area) */}
      <div className="space-y-4 p-4 border rounded-lg bg-secondary/10">
        <h4 className="font-semibold">Site Location</h4>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>State</Label>
            <select className="w-full rounded-md border p-2" value={meduClinic?.state || ""} onChange={(e) => updateField({ state: e.target.value, city: "", area: "" })}>
              <option value="">Select state</option>
              {Object.keys(statesCities).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>City</Label>
            {meduClinic?.state ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[160px] overflow-y-auto p-2 border rounded">
                {statesCities[meduClinic.state].map((city) => (
                  <label key={city} className="flex items-center gap-2">
                    <Checkbox checked={(meduClinic?.city === city)} onCheckedChange={(checked) => checked && updateField({ city })} />
                    <span className="text-sm">{city}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2">
                  <Checkbox checked={(meduClinic?.city === "Other")} onCheckedChange={(checked) => checked && updateField({ city: "Other" })} />
                  <span className="text-sm">Other</span>
                </label>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">Select a state to choose cities</div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Area / Locality</Label>
            <Input value={meduClinic?.area || ""} onChange={(e) => updateField({ area: e.target.value })} placeholder="Enter area / locality" />
          </div>
        </div>
        {meduClinic?.city === "Other" && (
          <Input placeholder="Enter other city" value={meduClinic?.otherCity || ""} onChange={(e) => updateField({ otherCity: e.target.value })} />
        )}
      </div>

      <div className="space-y-2">
        <Label>Number of Shifts</Label>
        <Select value={(meduClinic?.numberOfShifts || 1).toString()} onValueChange={(v) => setNumberOfShifts(Number(v))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1</SelectItem>
            <SelectItem value="2">2</SelectItem>
            <SelectItem value="3">3</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Shift-specific staffing */}
      <div className="space-y-4">
        {Array.from({ length: meduClinic?.numberOfShifts || 1 }).map((_, i) => (
          <div key={i} className="p-4 border rounded">
            <h4 className="font-semibold">Shift {i + 1} (8 hours)</h4>
            <div className="grid md:grid-cols-2 gap-4 mt-2">
              <div className="space-y-2">
                <Label>Doctors Required per Shift</Label>
                <Input type="number" min={0} value={meduClinic?.shifts?.[i]?.doctorsPerShift || 0} onChange={(e) => updateShift(i, { doctorsPerShift: Number(e.target.value || 0) })} />
              </div>
              <div className="space-y-2">
                <Label>Nurses Required per Shift</Label>
                <Input type="number" min={0} value={meduClinic?.shifts?.[i]?.nursesPerShift || 0} onChange={(e) => updateShift(i, { nursesPerShift: Number(e.target.value || 0) })} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Equipment selection */}
      <div className="space-y-2">
        <Label>Equipment Required (select multiple)</Label>
        <div className="grid md:grid-cols-2 gap-2">
          {combinedEquipment.map((eq) => (
            <label key={eq.name} className="flex items-center gap-2">
              <input type="checkbox" checked={(meduClinic?.selectedEquipment || []).includes(eq.name)} onChange={(e) => toggleEquipment(eq.name, e.target.checked)} />
              <span>{eq.name} (₹{eq.cost})</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Equipment list is managed by the Admin. You can only select from available items.</p>
      </div>

      {/* Financial Summary - Invoice Style */}
      <div className="p-6 bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary/20 rounded-lg space-y-4">
        <h4 className="text-lg font-bold text-primary">Financial Summary</h4>
        
        <div className="bg-white rounded-lg border-2 border-primary/20 overflow-hidden shadow-lg">
          <table className="w-full text-sm">
            <thead className="bg-primary text-white">
              <tr>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-center">Quantity</th>
                <th className="p-3 text-right">Rate</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {/* Staffing Costs */}
              <tr className="bg-blue-50">
                <td colSpan={4} className="p-2 font-semibold text-blue-800">Staffing Costs</td>
              </tr>
              <tr>
                <td className="p-3">
                  Doctors<br/>
                  <span className="text-xs text-muted-foreground">
                    {staffingCost.totalDoctorsPerDay} doctors × {meduClinic?.numberOfShifts || 1} shifts × {staffingCost.days} days
                  </span>
                </td>
                <td className="p-3 text-center">{staffingCost.totalDoctorsPerDay * (meduClinic?.numberOfShifts || 1) * staffingCost.days}</td>
                <td className="p-3 text-right">{calculationServiceV2.formatCurrency(doctorCost)}/shift</td>
                <td className="p-3 text-right font-semibold">{calculationServiceV2.formatCurrency(staffingCost.doctorCostTotal)}</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="p-3">
                  Nurses<br/>
                  <span className="text-xs text-muted-foreground">
                    {staffingCost.totalNursesPerDay} nurses × {meduClinic?.numberOfShifts || 1} shifts × {staffingCost.days} days
                  </span>
                </td>
                <td className="p-3 text-center">{staffingCost.totalNursesPerDay * (meduClinic?.numberOfShifts || 1) * staffingCost.days}</td>
                <td className="p-3 text-right">{calculationServiceV2.formatCurrency(nurseCost)}/shift</td>
                <td className="p-3 text-right font-semibold">{calculationServiceV2.formatCurrency(staffingCost.nurseCostTotal)}</td>
              </tr>
              
              {/* Equipment Costs */}
              {equipmentCostSum > 0 && (
                <>
                  <tr className="bg-green-50">
                    <td colSpan={4} className="p-2 font-semibold text-green-800">Equipment</td>
                  </tr>
                  {combinedEquipment.filter(e => (meduClinic?.selectedEquipment || []).includes(e.name)).map((eq) => (
                    <tr key={eq.name}>
                      <td className="p-3">{eq.name}</td>
                      <td className="p-3 text-center">1</td>
                      <td className="p-3 text-right">{calculationServiceV2.formatCurrency(eq.cost)}</td>
                      <td className="p-3 text-right font-semibold">{calculationServiceV2.formatCurrency(eq.cost)}</td>
                    </tr>
                  ))}
                </>
              )}
              
              {/* Subtotal */}
              <tr className="bg-primary/10 font-bold">
                <td colSpan={3} className="p-3 text-right">Subtotal (Before Discount)</td>
                <td className="p-3 text-right text-primary text-lg">{calculationServiceV2.formatCurrency(netBeforeDiscount)}</td>
              </tr>
              
              {/* Discount */}
              {(meduClinic?.discountPercent || 0) > 0 && (
                <tr className="bg-red-50">
                  <td colSpan={3} className="p-3 text-right text-red-700">
                    Discount ({meduClinic?.discountPercent}%)
                  </td>
                  <td className="p-3 text-right font-semibold text-red-700">
                    - {calculationServiceV2.formatCurrency(discountAmount)}
                  </td>
                </tr>
              )}
              
              {/* Total Revenue */}
              <tr className="bg-green-100 font-bold text-lg">
                <td colSpan={3} className="p-4 text-right text-green-800">
                  Total Revenue from this Contract
                </td>
                <td className="p-4 text-right text-green-700 text-xl">
                  {calculationServiceV2.formatCurrency(finalRevenue)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Contract Details */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t-2 border-primary/20">
          <div className="text-sm">
            <span className="text-muted-foreground">Contract Duration:</span>
            <span className="ml-2 font-semibold">{computeContractDuration(meduClinic?.contractStartDate, meduClinic?.contractEndDate).human || "N/A"}</span>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">Number of Days:</span>
            <span className="ml-2 font-semibold">{staffingCost.days} days</span>
          </div>
        </div>

        {/* Discount Input */}
        <div className="pt-4 border-t border-primary/20">
          <Label className="text-base">Apply Discount</Label>
          <div className="flex items-center gap-4 mt-2">
            <Input 
              type="number" 
              min={0} 
              max={100} 
              value={meduClinic?.discountPercent || 0} 
              onChange={(e) => updateField({ discountPercent: Number(e.target.value || 0) })}
              className="w-32"
            />
            <span className="text-sm text-muted-foreground">% off the subtotal</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default MeduClinicForm;

