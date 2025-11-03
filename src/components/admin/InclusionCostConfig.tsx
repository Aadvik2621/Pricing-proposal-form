import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InclusionCosts } from "@/types/site";

interface InclusionCostConfigProps {
  costs: InclusionCosts;
  onUpdate: (costs: InclusionCosts) => void;
}

const InclusionCostConfig = ({ costs, onUpdate }: InclusionCostConfigProps) => {
  const updateCost = (field: keyof InclusionCosts, value: string) => {
    onUpdate({
      ...costs,
      [field]: parseFloat(value) || 0,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inclusion Costs Configuration</CardTitle>
        <CardDescription>
          Configure pricing for diesel, maintenance, and other billing-related costs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="dieselPricePerKm">Diesel Price per KM (₹)</Label>
            <Input
              id="dieselPricePerKm"
              type="number"
              min="0"
              step="0.01"
              value={costs.dieselPricePerKm}
              onChange={(e) => updateCost("dieselPricePerKm", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maintenancePrice">Maintenance Price (₹/month)</Label>
            <Input
              id="maintenancePrice"
              type="number"
              min="0"
              step="0.01"
              value={costs.maintenancePrice}
              onChange={(e) => updateCost("maintenancePrice", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perTripCost">Cost per Trip (₹)</Label>
            <Input
              id="perTripCost"
              type="number"
              min="0"
              step="0.01"
              value={costs.perTripCost}
              onChange={(e) => updateCost("perTripCost", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perActivityCost">Cost per Activity (₹)</Label>
            <Input
              id="perActivityCost"
              type="number"
              min="0"
              step="0.01"
              value={costs.perActivityCost}
              onChange={(e) => updateCost("perActivityCost", e.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InclusionCostConfig;
