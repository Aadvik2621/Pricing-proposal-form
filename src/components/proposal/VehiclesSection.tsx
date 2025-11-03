import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProposalFormData } from "@/types/proposal";

interface VehiclesSectionProps {
  formData: ProposalFormData;
  updateFormData: (updates: Partial<ProposalFormData>) => void;
}

const VehiclesSection = ({ formData, updateFormData }: VehiclesSectionProps) => {
  const updateVehicle = (
    location: "vehiclesWithin" | "vehiclesBeyond",
    type: "bls" | "als" | "pt",
    value: string
  ) => {
    const num = parseInt(value) || 0;
    updateFormData({
      [location]: {
        ...formData[location],
        [type]: num,
      },
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Vehicles Required</h2>

      <div className="space-y-2">
        <Label htmlFor="vehicleCondition">Vehicle Condition</Label>
        <Select
          value={formData.vehicleCondition}
          onValueChange={(value) => updateFormData({ vehicleCondition: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover z-50">
            <SelectItem value="New">New</SelectItem>
            <SelectItem value="Used">Used</SelectItem>
            <SelectItem value="No Condition">No Condition</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          Please add the number of vehicles required:
        </h3>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Within City Limits */}
          <div className="space-y-4 p-6 border rounded-lg bg-secondary/20">
            <h4 className="font-semibold text-center">Within City Limits</h4>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="within-bls">BLS</Label>
                <Input
                  id="within-bls"
                  type="number"
                  min="0"
                  value={formData.vehiclesWithin.bls}
                  onChange={(e) =>
                    updateVehicle("vehiclesWithin", "bls", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="within-als">ALS</Label>
                <Input
                  id="within-als"
                  type="number"
                  min="0"
                  value={formData.vehiclesWithin.als}
                  onChange={(e) =>
                    updateVehicle("vehiclesWithin", "als", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="within-pt">PT</Label>
                <Input
                  id="within-pt"
                  type="number"
                  min="0"
                  value={formData.vehiclesWithin.pt}
                  onChange={(e) =>
                    updateVehicle("vehiclesWithin", "pt", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Beyond City Limits */}
          <div className="space-y-4 p-6 border rounded-lg bg-secondary/20">
            <h4 className="font-semibold text-center">Beyond City Limits</h4>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="beyond-bls">BLS</Label>
                <Input
                  id="beyond-bls"
                  type="number"
                  min="0"
                  value={formData.vehiclesBeyond.bls}
                  onChange={(e) =>
                    updateVehicle("vehiclesBeyond", "bls", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beyond-als">ALS</Label>
                <Input
                  id="beyond-als"
                  type="number"
                  min="0"
                  value={formData.vehiclesBeyond.als}
                  onChange={(e) =>
                    updateVehicle("vehiclesBeyond", "als", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beyond-pt">PT</Label>
                <Input
                  id="beyond-pt"
                  type="number"
                  min="0"
                  value={formData.vehiclesBeyond.pt}
                  onChange={(e) =>
                    updateVehicle("vehiclesBeyond", "pt", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehiclesSection;
