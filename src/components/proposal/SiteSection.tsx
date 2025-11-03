import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { SiteData } from "@/types/site";
import statesCities from "@/data/statesCities";
import { useState } from "react";
import { calculationServiceV2 } from "@/services/calculationServiceV2";

interface SiteSectionProps {
  site: SiteData;
  siteIndex: number;
  totalSites: number;
  onUpdate: (siteIndex: number, updates: Partial<SiteData>) => void;
  onRemove: (siteIndex: number) => void;
  adminCosts: any;
  inclusionCosts: any;
  errors?: {
    siteName?: boolean;
    // add more field-level flags as needed
  } | null;
}

const SiteSection = ({ site, siteIndex, totalSites, onUpdate, onRemove, adminCosts, inclusionCosts, errors }: SiteSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const hasError = (field: string) => errors?.[field as keyof typeof errors];

  // Helper to get input error class
  const getInputErrorClass = (field: string) => 
    hasError(field) ? "border-destructive focus-visible:ring-destructive" : "";
  
  const calculateAndUpdateRevenue = (updates: Partial<SiteData>) => {
    const updatedSite = { ...site, ...updates };
    if (adminCosts && inclusionCosts) {
      const { monthlyRevenue, totalContractRevenue } = calculationServiceV2.calculateSiteRevenue(
        updatedSite,
        adminCosts,
        inclusionCosts
      );
      onUpdate(siteIndex, { ...updates, monthlyRevenue, totalContractRevenue });
    } else {
      onUpdate(siteIndex, updates);
    }
  };

  const toggleCity = (city: string, checked: boolean) => {
    const cities = checked
      ? [...site.cities, city]
      : site.cities.filter((c) => c !== city);
    onUpdate(siteIndex, { cities });
  };

  return (
    <Card className="p-6 space-y-6 bg-gradient-to-br from-secondary/20 to-background border-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-xl font-bold text-primary">Site {siteIndex + 1}</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
        {totalSites > 1 && (
          <Button
            type="button"
            onClick={() => onRemove(siteIndex)}
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Remove Site
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="space-y-6">
          {/* Site Name */}
          <div className="space-y-2">
            <Label htmlFor={`site-name-${siteIndex}`}>Site Name</Label>
            <Input
              id={`site-name-${siteIndex}`}
              value={site.siteName}
              onChange={(e) => onUpdate(siteIndex, { siteName: e.target.value })}
              className={getInputErrorClass("siteName")}
              placeholder="e.g., Delhi Operations Center"
            />
          </div>

          {/* State Selection */}
          <div className="space-y-2">
            <Label>State</Label>
            <Select
              value={site.state}
              onValueChange={(value) => onUpdate(siteIndex, { state: value, cities: [] })}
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

          {/* Cities */}
          {site.state && (
            <div className="space-y-2">
              <Label>Cities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[150px] overflow-y-auto p-4 border rounded-lg bg-background">
                {statesCities[site.state]?.map((city) => (
                  <div key={city} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${siteIndex}-${city}`}
                      checked={site.cities.includes(city)}
                      onCheckedChange={(checked) => toggleCity(city, checked as boolean)}
                    />
                    <label htmlFor={`${siteIndex}-${city}`} className="text-sm cursor-pointer">
                      {city}
                    </label>
                  </div>
                ))}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`${siteIndex}-other`}
                    checked={site.cities.includes("Other")}
                    onCheckedChange={(checked) => toggleCity("Other", checked as boolean)}
                  />
                  <label htmlFor={`${siteIndex}-other`} className="text-sm font-medium cursor-pointer">
                    Other
                  </label>
                </div>
              </div>

              {site.cities.includes("Other") && (
                <Input
                  placeholder="Enter other city"
                  value={site.otherCity || ""}
                  onChange={(e) => onUpdate(siteIndex, { otherCity: e.target.value })}
                />
              )}
            </div>
          )}

          {/* Vehicles */}
          <div className="space-y-4">
            <h4 className="font-semibold text-primary">Vehicles Required</h4>
            
            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Within City Limits</Label>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor={`within-bls-${siteIndex}`}>BLS</Label>
                  <Input
                    id={`within-bls-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesWithin.bls}
                    onChange={(e) => calculateAndUpdateRevenue({
                      vehiclesWithin: { ...site.vehiclesWithin, bls: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`within-als-${siteIndex}`}>ALS</Label>
                  <Input
                    id={`within-als-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesWithin.als}
                    onChange={(e) => calculateAndUpdateRevenue({
                      vehiclesWithin: { ...site.vehiclesWithin, als: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`within-pt-${siteIndex}`}>PT</Label>
                  <Input
                    id={`within-pt-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesWithin.pt}
                    onChange={(e) => calculateAndUpdateRevenue({
                      vehiclesWithin: { ...site.vehiclesWithin, pt: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Beyond City Limits</Label>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor={`beyond-bls-${siteIndex}`}>BLS</Label>
                  <Input
                    id={`beyond-bls-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesBeyond.bls}
                    onChange={(e) => onUpdate(siteIndex, {
                      vehiclesBeyond: { ...site.vehiclesBeyond, bls: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`beyond-als-${siteIndex}`}>ALS</Label>
                  <Input
                    id={`beyond-als-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesBeyond.als}
                    onChange={(e) => onUpdate(siteIndex, {
                      vehiclesBeyond: { ...site.vehiclesBeyond, als: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`beyond-pt-${siteIndex}`}>PT</Label>
                  <Input
                    id={`beyond-pt-${siteIndex}`}
                    type="number"
                    min="0"
                    value={site.vehiclesBeyond.pt}
                    onChange={(e) => onUpdate(siteIndex, {
                      vehiclesBeyond: { ...site.vehiclesBeyond, pt: parseInt(e.target.value) || 0 }
                    })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Staffing */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4 p-4 border rounded-lg bg-secondary/10">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`drivers-${siteIndex}`}
                  checked={site.driversIncluded}
                  onCheckedChange={(checked) => onUpdate(siteIndex, { driversIncluded: checked as boolean })}
                />
                <Label htmlFor={`drivers-${siteIndex}`} className="font-semibold">
                  Driver Included
                </Label>
              </div>

              {site.driversIncluded && (
                <>
                  <div className="space-y-2">
                    <Label>Driver Count</Label>
                    <Input
                      type="number"
                      min="0"
                      value={site.driverCount}
                      onChange={(e) => onUpdate(siteIndex, { driverCount: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Driver Experience</Label>
                    <RadioGroup
                      value={site.driverExperience}
                      onValueChange={(value) => onUpdate(siteIndex, { driverExperience: value })}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="0-2" id={`driver-0-2-${siteIndex}`} />
                        <Label htmlFor={`driver-0-2-${siteIndex}`} className="cursor-pointer">0–2 years</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="2-5" id={`driver-2-5-${siteIndex}`} />
                        <Label htmlFor={`driver-2-5-${siteIndex}`} className="cursor-pointer">2–5 years</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="5+" id={`driver-5+-${siteIndex}`} />
                        <Label htmlFor={`driver-5+-${siteIndex}`} className="cursor-pointer">5+ years</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4 p-4 border rounded-lg bg-secondary/10">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`paramedics-${siteIndex}`}
                  checked={site.paramedicsIncluded}
                  onCheckedChange={(checked) => onUpdate(siteIndex, { paramedicsIncluded: checked as boolean })}
                />
                <Label htmlFor={`paramedics-${siteIndex}`} className="font-semibold">
                  Paramedic Included
                </Label>
              </div>

              {site.paramedicsIncluded && (
                <>
                  <div className="space-y-2">
                    <Label>Paramedic Count</Label>
                    <Input
                      type="number"
                      min="0"
                      value={site.paramedicCount}
                      onChange={(e) => calculateAndUpdateRevenue({ paramedicCount: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Paramedic Experience</Label>
                    <RadioGroup
                      value={site.paramedicExperience}
                      onValueChange={(value) => calculateAndUpdateRevenue({ paramedicExperience: value })}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="0-2" id={`paramedic-0-2-${siteIndex}`} />
                        <Label htmlFor={`paramedic-0-2-${siteIndex}`} className="cursor-pointer">0–2 years</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="2-5" id={`paramedic-2-5-${siteIndex}`} />
                        <Label htmlFor={`paramedic-2-5-${siteIndex}`} className="cursor-pointer">2–5 years</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="5+" id={`paramedic-5+-${siteIndex}`} />
                        <Label htmlFor={`paramedic-5+-${siteIndex}`} className="cursor-pointer">5+ years</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Billing Configuration */}
          <div className="space-y-4 p-4 border rounded-lg bg-primary/5">
            <h4 className="font-semibold text-primary">Billing Configuration</h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Month</Label>
                <Input
                  type="month"
                  value={site.indicativeStartMonth}
                  onChange={(e) => onUpdate(siteIndex, { indicativeStartMonth: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Billing Pattern</Label>
                <Select
                  value={site.billingPattern}
                  onValueChange={(value) => calculateAndUpdateRevenue({ billingPattern: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover z-50">
                    <SelectItem value="Per Kilometre">Per Kilometre</SelectItem>
                    <SelectItem value="Per Trip">Per Trip</SelectItem>
                    <SelectItem value="Per Activity">Per Activity</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {site.billingPattern === "Per Kilometre" && (
              <div className="space-y-2">
                <Label>Expected Usage (km/month)</Label>
                <Input
                  type="number"
                  min="0"
                  value={site.expectedUsageKm || 0}
                  onChange={(e) => calculateAndUpdateRevenue({ expectedUsageKm: parseInt(e.target.value) || 0 })}
                />
              </div>
            )}

            {site.billingPattern === "Per Trip" && (
              <div className="space-y-2">
                <Label>Expected Trips per Month</Label>
                <Input
                  type="number"
                  min="0"
                  value={site.expectedTripsPerMonth || 0}
                  onChange={(e) => calculateAndUpdateRevenue({ expectedTripsPerMonth: parseInt(e.target.value) || 0 })}
                />
              </div>
            )}
          </div>

          {/* Inclusions */}
          <div className="space-y-3 p-4 border rounded-lg bg-secondary/10">
            <h4 className="font-semibold text-primary">Inclusions</h4>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`diesel-${siteIndex}`}
                  checked={site.dieselIncluded}
                  onCheckedChange={(checked) => calculateAndUpdateRevenue({ dieselIncluded: checked as boolean })}
                />
                <Label htmlFor={`diesel-${siteIndex}`}>Diesel Included</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`maintenance-${siteIndex}`}
                  checked={site.maintenanceIncluded}
                  onCheckedChange={(checked) => calculateAndUpdateRevenue({ maintenanceIncluded: checked as boolean })}
                />
                <Label htmlFor={`maintenance-${siteIndex}`}>Maintenance Included</Label>
              </div>

              <div className="space-y-2">
                <Label>Other Inclusions</Label>
                <Input
                  value={site.otherInclusions}
                  onChange={(e) => onUpdate(siteIndex, { otherInclusions: e.target.value })}
                  placeholder="Enter other inclusions"
                />
              </div>
            </div>
          </div>

          {/* Contract Duration and Special Requirements */}
          <div className="space-y-3 p-4 border rounded-lg bg-secondary/10">
            <h4 className="font-semibold text-primary">Site-Specific Details</h4>
            
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor={`duration-${siteIndex}`}>Contract Duration (months)</Label>
                <Input
                  id={`duration-${siteIndex}`}
                  type="number"
                  min="1"
                  value={site.contractDuration ?? ""}
                  onChange={(e) => {
                    const duration = e.target.value;
                    calculateAndUpdateRevenue({ 
                      contractDuration: duration 
                    });
                  }}
                  placeholder="Enter duration in months"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`requirements-${siteIndex}`}>Special Requirements</Label>
                <textarea
                  id={`requirements-${siteIndex}`}
                  className="min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  value={site.specialRequirements}
                  onChange={(e) => onUpdate(siteIndex, { specialRequirements: e.target.value })}
                  placeholder="Enter any special requirements for this site..."
                />
              </div>
            </div>
          </div>

          {/* Site Revenue Summary */}
          <div className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary/20 rounded-lg space-y-4">
            {/* Revenue Breakdown Table */}
            <div className="space-y-2">
              <h4 className="font-semibold text-primary">Revenue Breakdown</h4>
              <div className="bg-white/80 rounded-lg border border-primary/10 overflow-hidden">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-primary/10">
                    {/* Revenue Breakdown Items */}
                    {adminCosts && inclusionCosts && calculationServiceV2.calculateSiteBreakdown(site, adminCosts, inclusionCosts).breakdown.map((item, index) => (
                      <tr key={item.label} className={index % 2 === 0 ? "bg-secondary/5" : ""}>
                        <td className="p-2 font-medium">{item.label}</td>
                        <td className="p-2 text-right">{calculationServiceV2.formatCurrency(item.value)}</td>
                      </tr>
                    ))}

                    {/* Total Monthly Revenue */}
                    <tr className="bg-primary/10 font-bold">
                      <td className="p-2">Total Monthly Revenue</td>
                      <td className="p-2 text-right text-primary">{calculationServiceV2.formatCurrency(site.monthlyRevenue)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Contract Value */}
            {site.contractDuration && (
              <div className="flex justify-between items-center pt-2 border-t border-primary/20">
                <span className="font-semibold text-primary">Total Contract Value ({site.contractDuration} months):</span>
                <span className="text-xl font-bold text-green-600">
                  {calculationServiceV2.formatCurrency(site.monthlyRevenue * parseInt(site.contractDuration))}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default SiteSection;
