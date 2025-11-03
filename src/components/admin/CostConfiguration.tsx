import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AdminCosts } from "@/types/proposal";

interface CostConfigurationProps {
  costs: AdminCosts;
  onUpdate: (costs: AdminCosts) => void;
}

const CostConfiguration = ({ costs, onUpdate }: CostConfigurationProps) => {
  const updateVehicleCost = (
    location: "within" | "beyond",
    type: "als" | "bls" | "pt",
    value: string
  ) => {
    const num = parseInt(value) || 0;
    onUpdate({
      ...costs,
      vehicleCosts: {
        ...costs.vehicleCosts,
        [location]: {
          ...costs.vehicleCosts[location],
          [type]: num,
        },
      },
    });
  };

  const updateExperienceCost = (
    role: "driver" | "paramedic",
    level: "0-2" | "2-5" | "5+",
    value: string
  ) => {
    const num = parseInt(value) || 0;
    onUpdate({
      ...costs,
      experienceCosts: {
        ...costs.experienceCosts,
        [role]: {
          ...costs.experienceCosts[role],
          [level]: num,
        },
      },
    });
  };

  const updateUsageRate = (value: string) => {
    const num = parseFloat(value) || 0;
    onUpdate({
      ...costs,
      usageRate: num,
    });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold">Cost Setup</h3>

      {/* Vehicle Costs */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold">Vehicle Type Costs</h4>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Within City Limits */}
          <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
            <h5 className="font-semibold">Within City Limits</h5>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="within-als-cost">ALS (₹)</Label>
                <Input
                  id="within-als-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.within.als}
                  onChange={(e) =>
                    updateVehicleCost("within", "als", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="within-bls-cost">BLS (₹)</Label>
                <Input
                  id="within-bls-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.within.bls}
                  onChange={(e) =>
                    updateVehicleCost("within", "bls", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="within-pt-cost">PT (₹)</Label>
                <Input
                  id="within-pt-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.within.pt}
                  onChange={(e) =>
                    updateVehicleCost("within", "pt", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Beyond City Limits */}
          <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
            <h5 className="font-semibold">Beyond City Limits</h5>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="beyond-als-cost">ALS (₹)</Label>
                <Input
                  id="beyond-als-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.beyond.als}
                  onChange={(e) =>
                    updateVehicleCost("beyond", "als", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beyond-bls-cost">BLS (₹)</Label>
                <Input
                  id="beyond-bls-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.beyond.bls}
                  onChange={(e) =>
                    updateVehicleCost("beyond", "bls", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beyond-pt-cost">PT (₹)</Label>
                <Input
                  id="beyond-pt-cost"
                  type="number"
                  min="0"
                  value={costs.vehicleCosts.beyond.pt}
                  onChange={(e) =>
                    updateVehicleCost("beyond", "pt", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Experience Level Costs */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold">Experience Level Costs</h4>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Driver */}
          <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
            <h5 className="font-semibold">Driver</h5>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="driver-0-2-cost">0–2 years (₹)</Label>
                <Input
                  id="driver-0-2-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.driver["0-2"]}
                  onChange={(e) =>
                    updateExperienceCost("driver", "0-2", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="driver-2-5-cost">2–5 years (₹)</Label>
                <Input
                  id="driver-2-5-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.driver["2-5"]}
                  onChange={(e) =>
                    updateExperienceCost("driver", "2-5", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="driver-5+-cost">5+ years (₹)</Label>
                <Input
                  id="driver-5+-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.driver["5+"]}
                  onChange={(e) =>
                    updateExperienceCost("driver", "5+", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Paramedic */}
          <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
            <h5 className="font-semibold">Paramedic</h5>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="paramedic-0-2-cost">0–2 years (₹)</Label>
                <Input
                  id="paramedic-0-2-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.paramedic["0-2"]}
                  onChange={(e) =>
                    updateExperienceCost("paramedic", "0-2", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paramedic-2-5-cost">2–5 years (₹)</Label>
                <Input
                  id="paramedic-2-5-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.paramedic["2-5"]}
                  onChange={(e) =>
                    updateExperienceCost("paramedic", "2-5", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paramedic-5+-cost">5+ years (₹)</Label>
                <Input
                  id="paramedic-5+-cost"
                  type="number"
                  min="0"
                  value={costs.experienceCosts.paramedic["5+"]}
                  onChange={(e) =>
                    updateExperienceCost("paramedic", "5+", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expected Usage */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold">Expected Usage</h4>
        <div className="max-w-md space-y-2">
          <Label htmlFor="usage-rate">Per Kilometer Cost (₹)</Label>
          <Input
            id="usage-rate"
            type="number"
            min="0"
            step="0.01"
            value={costs.usageRate}
            onChange={(e) => updateUsageRate(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            This cost will be multiplied with the user-entered expected usage
          </p>
        </div>
      </div>
    </div>
  );
};

export default CostConfiguration;
