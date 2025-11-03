import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2 } from "lucide-react";
import { ProposalFormData, StateCity } from "@/types/proposal";
import statesCities from "@/data/statesCities";

interface LocationSectionProps {
  formData: ProposalFormData;
  updateFormData: (updates: Partial<ProposalFormData>) => void;
}

const LocationSection = ({ formData, updateFormData }: LocationSectionProps) => {
  const addLocation = () => {
    updateFormData({
      locations: [...formData.locations, { state: "", cities: [] }],
    });
  };

  const removeLocation = (index: number) => {
    const newLocations = formData.locations.filter((_, i) => i !== index);
    updateFormData({ locations: newLocations });
  };

  const updateLocation = (index: number, updates: Partial<StateCity>) => {
    const newLocations = [...formData.locations];
    newLocations[index] = { ...newLocations[index], ...updates };
    updateFormData({ locations: newLocations });
  };

  const toggleCity = (locationIndex: number, city: string, checked: boolean) => {
    const location = formData.locations[locationIndex];
    const cities = checked
      ? [...location.cities, city]
      : location.cities.filter((c) => c !== city);
    updateLocation(locationIndex, { cities });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">Location</h2>
        <Button
          type="button"
          onClick={addLocation}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Another State
        </Button>
      </div>

      {formData.locations.map((location, index) => (
        <div key={index} className="p-6 border rounded-lg space-y-4 bg-secondary/30">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Location {index + 1}</h3>
            {formData.locations.length > 1 && (
              <Button
                type="button"
                onClick={() => removeLocation(index)}
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label>State</Label>
            <Select
              value={location.state}
              onValueChange={(value) => updateLocation(index, { state: value, cities: [] })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50 max-h-[300px]">
                {Object.keys(statesCities).map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {location.state && (
            <div className="space-y-2">
              <Label>Cities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[200px] overflow-y-auto p-4 border rounded-lg bg-background">
                {statesCities[location.state]?.map((city) => (
                  <div key={city} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${index}-${city}`}
                      checked={location.cities.includes(city)}
                      onCheckedChange={(checked) =>
                        toggleCity(index, city, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`${index}-${city}`}
                      className="text-sm cursor-pointer"
                    >
                      {city}
                    </label>
                  </div>
                ))}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`${index}-other`}
                    checked={location.cities.includes("Other")}
                    onCheckedChange={(checked) =>
                      toggleCity(index, "Other", checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`${index}-other`}
                    className="text-sm font-medium cursor-pointer"
                  >
                    Other
                  </label>
                </div>
              </div>

              {location.cities.includes("Other") && (
                <Input
                  placeholder="Enter other city"
                  value={location.otherCity || ""}
                  onChange={(e) => updateLocation(index, { otherCity: e.target.value })}
                />
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default LocationSection;
