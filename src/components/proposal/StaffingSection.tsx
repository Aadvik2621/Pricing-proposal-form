import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ProposalFormData } from "@/types/proposal";

interface StaffingSectionProps {
  formData: ProposalFormData;
  updateFormData: (updates: Partial<ProposalFormData>) => void;
}

const StaffingSection = ({ formData, updateFormData }: StaffingSectionProps) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Staffing</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Driver Section */}
        <div className="space-y-4 p-6 border rounded-lg bg-secondary/20">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="driversIncluded"
              checked={formData.driversIncluded}
              onCheckedChange={(checked) =>
                updateFormData({ driversIncluded: checked as boolean })
              }
            />
            <Label htmlFor="driversIncluded" className="font-semibold">
              Driver Included
            </Label>
          </div>

          {formData.driversIncluded && (
            <>
              <div className="space-y-2">
                <Label htmlFor="driverCount">Driver Count</Label>
                <Input
                  id="driverCount"
                  type="number"
                  min="0"
                  value={formData.driverCount}
                  onChange={(e) =>
                    updateFormData({ driverCount: parseInt(e.target.value) || 0 })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Driver Experience Level</Label>
                <RadioGroup
                  value={formData.driverExperience}
                  onValueChange={(value) =>
                    updateFormData({ driverExperience: value })
                  }
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="0-2" id="driver-0-2" />
                    <Label htmlFor="driver-0-2" className="cursor-pointer">
                      0–2 years
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="2-5" id="driver-2-5" />
                    <Label htmlFor="driver-2-5" className="cursor-pointer">
                      2–5 years
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="5+" id="driver-5+" />
                    <Label htmlFor="driver-5+" className="cursor-pointer">
                      5+ years
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </>
          )}
        </div>

        {/* Paramedic Section */}
        <div className="space-y-4 p-6 border rounded-lg bg-secondary/20">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="paramedicsIncluded"
              checked={formData.paramedicsIncluded}
              onCheckedChange={(checked) =>
                updateFormData({ paramedicsIncluded: checked as boolean })
              }
            />
            <Label htmlFor="paramedicsIncluded" className="font-semibold">
              Paramedic Included
            </Label>
          </div>

          {formData.paramedicsIncluded && (
            <>
              <div className="space-y-2">
                <Label htmlFor="paramedicCount">Paramedic Count</Label>
                <Input
                  id="paramedicCount"
                  type="number"
                  min="0"
                  value={formData.paramedicCount}
                  onChange={(e) =>
                    updateFormData({
                      paramedicCount: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Paramedic Experience Level</Label>
                <RadioGroup
                  value={formData.paramedicExperience}
                  onValueChange={(value) =>
                    updateFormData({ paramedicExperience: value })
                  }
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="0-2" id="paramedic-0-2" />
                    <Label htmlFor="paramedic-0-2" className="cursor-pointer">
                      0–2 years
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="2-5" id="paramedic-2-5" />
                    <Label htmlFor="paramedic-2-5" className="cursor-pointer">
                      2–5 years
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="5+" id="paramedic-5+" />
                    <Label htmlFor="paramedic-5+" className="cursor-pointer">
                      5+ years
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffingSection;
