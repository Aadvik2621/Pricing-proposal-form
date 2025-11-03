import React, { useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminServiceV2 } from "@/services/adminServiceV2";
import { ProposalFormDataV2 } from "@/types/proposalV2";

interface MeduAlertFormProps {
  meduAlert?: ProposalFormDataV2["meduAlert"];
  onUpdate: (updates: Partial<ProposalFormDataV2["meduAlert"]>) => void;
  errors?: {
    employeesCovered?: boolean;
  } | null;
}

const formatINR = (v: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);

const MeduAlertForm: React.FC<MeduAlertFormProps> = ({ meduAlert, onUpdate, errors }) => {
  const settings = adminServiceV2.getSettings();
  const adminRate = settings.meduAlertRatePerPerson ?? 0;

  // populate ratePerPerson from admin settings when component mounts or adminRate changes
  useEffect(() => {
    if (!meduAlert || meduAlert.ratePerPerson !== adminRate) {
      onUpdate({ ratePerPerson: adminRate });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminRate]);

  const employees = meduAlert?.employeesCovered || 0;
  const duration = meduAlert?.durationYears || 1;
  const discount = meduAlert?.discountPercent || 0;

  const baseTotal = employees * (meduAlert?.ratePerPerson ?? adminRate) * duration;
  const discountValue = Math.round((baseTotal * (discount / 100)) || 0);
  const netTotal = Math.round(baseTotal - discountValue);
  const grandTotal = netTotal; // placeholder if taxes/fees added later

  // report computed totals back to parent whenever inputs change
  useEffect(() => {
    onUpdate({ baseTotal, discountValue, netTotal, grandTotal });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees, duration, discount, meduAlert?.ratePerPerson]);

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-secondary/10">
      <h3 className="text-lg font-semibold">Medu Alert Configuration</h3>

      <div className="space-y-2">
        <Label>Client Company Name</Label>
        <Input value={meduAlert?.clientCompanyName || ""} onChange={(e) => onUpdate({ clientCompanyName: e.target.value })} />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Number of Employees Covered</Label>
          <Input
            type="number"
            min={0}
            value={meduAlert?.employeesCovered ?? ""}
            onChange={(e) => {
              const v = parseInt(e.target.value) || 0;
              onUpdate({ employeesCovered: v });
            }}
            className={errors?.employeesCovered ? 'border-red-500 ring-1 ring-red-300' : ''}
          />
        </div>

        <div className="space-y-2">
          <Label>Rate Per Person (₹)</Label>
          <Input value={adminRate} disabled className="bg-secondary" />
          <p className="text-xs text-muted-foreground">Managed via Admin Panel</p>
        </div>

        <div className="space-y-2">
          <Label>Duration</Label>
          <Select value={(meduAlert?.durationYears || 1).toString()} onValueChange={(val) => onUpdate({ durationYears: parseInt(val) || 1 })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Year</SelectItem>
              <SelectItem value="2">2 Years</SelectItem>
              <SelectItem value="3">3 Years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Discount %</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={meduAlert?.discountPercent ?? 0}
            onChange={(e) => {
              let v = parseFloat(e.target.value) || 0;
              if (v < 0) v = 0;
              if (v > 100) v = 100;
              onUpdate({ discountPercent: v });
            }}
          />
          <p className="text-xs text-muted-foreground">Validation: employees &gt; 0, discount ≤ 100%</p>
        </div>

        <div className="space-y-2">
          <Label>Live Preview</Label>
          <div className="p-3 bg-white rounded-md shadow-sm">
            <div className="flex justify-between"><span>Base Total</span><strong>{formatINR(baseTotal)}</strong></div>
            <div className="flex justify-between"><span>Discount Applied</span><strong>- {formatINR(discountValue)}</strong></div>
            <div className="flex justify-between"><span>Net Total</span><strong>{formatINR(netTotal)}</strong></div>
            <div className="flex justify-between mt-2 pt-2 border-t"><span className="text-lg">Grand Total</span><strong className="text-lg">{formatINR(grandTotal)}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeduAlertForm;
