import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ProposalFormData } from "@/types/proposal";

interface FinancialsSectionProps {
  formData: ProposalFormData;
  updateFormData: (updates: Partial<ProposalFormData>) => void;
}

const FinancialsSection = ({ formData, updateFormData }: FinancialsSectionProps) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Financials</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="indicativeStartMonth">Indicative Start Month</Label>
          <Input
            id="indicativeStartMonth"
            type="month"
            value={formData.indicativeStartMonth}
            onChange={(e) =>
              updateFormData({ indicativeStartMonth: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="billingPattern">Billing Pattern</Label>
          <Select
            value={formData.billingPattern}
            onValueChange={(value) => updateFormData({ billingPattern: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
              <SelectItem value="Per Trip">Per Trip</SelectItem>
              <SelectItem value="Monthly">Monthly</SelectItem>
              <SelectItem value="Quarterly">Quarterly</SelectItem>
              <SelectItem value="Annually">Annually</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="expectedUsage">Expected Usage (KM/month)</Label>
          <Input
            id="expectedUsage"
            type="number"
            min="0"
            value={formData.expectedUsage}
            onChange={(e) => updateFormData({ expectedUsage: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expectedRevenue">Expected Revenue</Label>
          <Input
            id="expectedRevenue"
            value={formData.expectedRevenue}
            disabled
            className="bg-secondary font-semibold text-primary"
          />
          <p className="text-xs text-muted-foreground">
            Auto-calculated based on configuration
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="discount">Discount (%)</Label>
          <Select
            value={formData.discount}
            onValueChange={(value) => updateFormData({ discount: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select discount" />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50 max-h-[300px]">
              <SelectItem value="0">0%</SelectItem>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}%
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="finalRevenue">Final Revenue After Discount</Label>
          <Input
            id="finalRevenue"
            value={formData.finalRevenue}
            disabled
            className="bg-secondary/50 font-bold text-primary text-lg"
          />
          <p className="text-xs text-muted-foreground">
            Expected Revenue - Discount Applied
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contractDuration">Contract Duration (months)</Label>
          <Input
            id="contractDuration"
            type="number"
            min="0"
            value={formData.contractDuration}
            onChange={(e) =>
              updateFormData({ contractDuration: e.target.value })
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="specialRequirements">Special Requirements</Label>
        <Textarea
          id="specialRequirements"
          value={formData.specialRequirements}
          onChange={(e) =>
            updateFormData({ specialRequirements: e.target.value })
          }
          rows={3}
          placeholder="Enter any special requirements"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="otherRevenue">Other Revenue Opportunities</Label>
        <Textarea
          id="otherRevenue"
          value={formData.otherRevenue}
          onChange={(e) => updateFormData({ otherRevenue: e.target.value })}
          rows={3}
          placeholder="Describe other revenue opportunities"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Other Inclusion</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="dieselIncluded"
              checked={formData.dieselIncluded}
              onCheckedChange={(checked) =>
                updateFormData({ dieselIncluded: checked as boolean })
              }
            />
            <Label htmlFor="dieselIncluded">Diesel Included</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="maintenanceIncluded"
              checked={formData.maintenanceIncluded}
              onCheckedChange={(checked) =>
                updateFormData({ maintenanceIncluded: checked as boolean })
              }
            />
            <Label htmlFor="maintenanceIncluded">Maintenance Included</Label>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="otherInclusion">Other Inclusions</Label>
          <Input
            id="otherInclusion"
            value={formData.otherInclusion}
            onChange={(e) => updateFormData({ otherInclusion: e.target.value })}
            placeholder="Enter other inclusions"
          />
        </div>
      </div>
    </div>
  );
};

export default FinancialsSection;
