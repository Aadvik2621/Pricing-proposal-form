import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Minus } from "lucide-react";
import statesCities from "@/data/statesCities";
import { EventDetails, EventConfig, AmbulanceType } from '@/types/event';
import { SiteData } from '@/types/site';
import { adminServiceV2 } from '@/services/adminServiceV2';
import { eventCalculatorServiceV2 } from '@/services/eventCalculatorServiceV2';

interface EventConfigurationProps {
  eventDetails?: EventDetails;
  // optional event config can be passed from parent; otherwise we use admin defaults
  eventConfig?: EventConfig;
  onUpdate: (updates: Partial<EventDetails>) => void;
  errors?: any;
  siteIndex?: number;
  totalSites?: number;
  site?: SiteData;
}

const EventConfiguration: React.FC<EventConfigurationProps> = ({
  eventDetails,
  eventConfig: propEventConfig,
  onUpdate,
  errors
}) => {
  const [eventConfig, setEventConfig] = useState<EventConfig>(adminServiceV2.getEventConfig());

  // estimate computed from requirements and eventConfig
  const [estimate, setEstimate] = useState<ReturnType<typeof eventCalculatorServiceV2.calculateEventEstimate> | null>(null);

  const addAmbulanceRequirement = () => {
    onUpdate({
      ambulanceRequirements: [
        ...eventDetails.ambulanceRequirements,
        { type: "BLS", count: 1 }
      ]
    });
  };

  const updateAmbulanceRequirement = (index: number, updates: Partial<{ type: AmbulanceType; count: number }>) => {
    const newRequirements = [...eventDetails.ambulanceRequirements];
    newRequirements[index] = { ...newRequirements[index], ...updates };
    onUpdate({ ambulanceRequirements: newRequirements });
  };

  const removeAmbulanceRequirement = (index: number) => {
    onUpdate({
      ambulanceRequirements: eventDetails.ambulanceRequirements.filter((_, i) => i !== index)
    });
  };

  const updateDates = (fromDate: string, toDate: string) => {
    if (!fromDate || !toDate) {
      onUpdate({
        dates: { fromDate, toDate, totalDays: 0 }
      });
      return;
    }
    
    const fromDateTime = new Date(fromDate);
    const toDateTime = new Date(toDate);
    const totalDays = Math.ceil((toDateTime.getTime() - fromDateTime.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    onUpdate({
      dates: { fromDate, toDate, totalDays }
    });
  };

  // recompute estimate whenever eventDetails or eventConfig change
  useEffect(() => {
    // Normalize the config: the app historically has two shapes for event settings:
    // 1) EventConfig (vehicleCosts:[], staffCosts:[], equipment:[], taxPercent)
    // 2) EventSettings (staffCosts: { doctor: number, paramedic: number... }, equipment: []) returned by eventServiceV2.getSettings()
    const adminCfg = eventConfig ?? adminServiceV2.getEventConfig();
    let cfgToUse: EventConfig = adminCfg;

    if (propEventConfig) {
      const p: any = propEventConfig;
      const looksLikeEventConfig = Array.isArray(p.staffCosts) && Array.isArray(p.vehicleCosts);
      if (looksLikeEventConfig) {
        cfgToUse = p as EventConfig;
      } else {
        // convert EventSettings -> EventConfig using admin defaults for missing fields
        const base = adminServiceV2.getEventConfig();
        const staffArray: any[] = [];
        if (p.staffCosts && typeof p.staffCosts === 'object') {
          for (const [key, val] of Object.entries(p.staffCosts)) {
            staffArray.push({ type: key, costPerDay: Number(val) || 0 });
          }
        } else {
          // fallback to base
          base.staffCosts.forEach(s => staffArray.push(s));
        }

        // normalize equipment: convert possible shapes to { id, name, costPerDay, isActive }
        // Merge equipment from both sources to ensure we have all equipment items
        const mergedEquipment = [...base.equipment];
        if (p.equipment && Array.isArray(p.equipment)) {
          for (const item of p.equipment) {
            const existingIndex = mergedEquipment.findIndex(e => e.id === item.id);
            if (existingIndex >= 0) {
              // Update existing item
              mergedEquipment[existingIndex] = {
                ...mergedEquipment[existingIndex],
                costPerDay: typeof item.costPerDay === 'number' ? item.costPerDay : 
                           (typeof item.cost === 'number' ? item.cost : 
                           (item.costPerDay ? Number(item.costPerDay) : mergedEquipment[existingIndex].costPerDay)),
                isActive: typeof item.isActive === 'boolean' ? item.isActive : true
              };
            } else {
              // Add new item
              mergedEquipment.push({
                id: item.id,
                name: item.name,
                costPerDay: typeof item.costPerDay === 'number' ? item.costPerDay : 
                           (typeof item.cost === 'number' ? item.cost : 
                           (item.costPerDay ? Number(item.costPerDay) : 0)),
                isActive: typeof item.isActive === 'boolean' ? item.isActive : true
              });
            }
          }
        }

        const equipmentArray = mergedEquipment;

        cfgToUse = {
          vehicleCosts: base.vehicleCosts,
          staffCosts: staffArray,
          equipment: equipmentArray,
          taxPercent: base.taxPercent ?? 0,
        } as EventConfig;
      }
    }

    const e = eventCalculatorServiceV2.calculateEventEstimate(eventDetails, cfgToUse);
    setEstimate(e as any);
  }, [eventDetails, propEventConfig, eventConfig]);

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-2 gap-6">

            <div className="space-y-2">
              <Label>Event Name</Label>
              <Input
                value={eventDetails.eventName}
                onChange={(e) => onUpdate({ eventName: e.target.value })}
                placeholder="Enter event name"
                className={errors?.eventName ? 'border-red-500 ring-1 ring-red-300' : ''}
              />
              {errors?.eventName && <span className="text-red-500 text-xs">Event Name is required</span>}
            </div>

            <div className="space-y-2">
              <Label>Organizer Name</Label>
              <Input
                value={eventDetails.organizerName}
                onChange={(e) => onUpdate({ organizerName: e.target.value })}
                placeholder="Enter organizer name"
              />
            </div>

            <div className="space-y-2">
              <Label>Contact Person Name</Label>
              <Input
                value={eventDetails.contactPersonName}
                onChange={(e) => onUpdate({ contactPersonName: e.target.value })}
                placeholder="Enter contact person name"
              />
            </div>

            <div className="space-y-2">
              <Label>Contact Person Phone</Label>
              <Input
                type="tel"
                value={eventDetails.contactPersonPhone}
                onChange={(e) => onUpdate({ contactPersonPhone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label>State</Label>
              <Select
                value={eventDetails.location.state}
                onValueChange={(value) => onUpdate({
                  location: { ...eventDetails.location, state: value, city: "" }
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(statesCities).map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors?.location && <span className="text-red-500 text-xs">Event Location is required</span>}
            </div>

            {eventDetails.location.state && (
              <div className="space-y-2">
                <Label>City</Label>
                <Select
                  value={eventDetails.location.city}
                  onValueChange={(value) => onUpdate({
                    location: { ...eventDetails.location, city: value }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {statesCities[eventDetails.location.state]?.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Area</Label>
              <Input
                value={eventDetails.location.area}
                onChange={(e) => onUpdate({
                  location: { ...eventDetails.location, area: e.target.value }
                })}
                placeholder="Enter area details"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Event Dates */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={eventDetails.dates.fromDate}
                onChange={(e) => updateDates(e.target.value, eventDetails.dates.toDate)}
                className={errors?.eventDate ? 'border-red-500 ring-1 ring-red-300' : ''}
              />
              {errors?.eventDate && <span className="text-red-500 text-xs">Event Date is required</span>}
            </div>

            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={eventDetails.dates.toDate}
                onChange={(e) => updateDates(eventDetails.dates.fromDate, e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Total Days</Label>
              <Input
                value={eventDetails.dates.totalDays}
                disabled
                className="bg-muted"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ambulance Requirements */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Ambulance Requirements</h3>
            <Button onClick={addAmbulanceRequirement} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Ambulance
            </Button>
          </div>

          <div className="space-y-4">
            {eventDetails.ambulanceRequirements.map((req, index) => (
              <div key={index} className="grid md:grid-cols-3 gap-4 items-end">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={req.type}
                    onValueChange={(value: AmbulanceType) => updateAmbulanceRequirement(index, { type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BLS">BLS</SelectItem>
                      <SelectItem value="ALS">ALS</SelectItem>
                      <SelectItem value="PT">PT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Count</Label>
                  <Input
                    type="number"
                    min="1"
                    value={req.count}
                    onChange={(e) => updateAmbulanceRequirement(index, { count: parseInt(e.target.value) || 1 })}
                  />
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAmbulanceRequirement(index)}
                  className="text-destructive hover:text-destructive/90"
                >
                  <Minus className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Staff Requirements */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">Medical Staff Requirements</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {(["drivers", "paramedics", "doctors", "nurses"] as const).map((type) => (
              <div key={type} className="space-y-2">
                <Label className="capitalize">{type}</Label>
                <Input
                  type="number"
                  min="0"
                  value={eventDetails.staffRequirements[type]}
                  onChange={(e) => onUpdate({
                    staffRequirements: {
                      ...eventDetails.staffRequirements,
                      [type]: parseInt(e.target.value) || 0
                    }
                  })}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Additional Equipment */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">Additional Equipment (If Required)</h3>
          <div className="grid grid-cols-2 gap-4">
            {eventConfig.equipment.map((item) => (
              <div key={item.id} className="flex items-start space-x-2">
                <Checkbox
                  id={item.id}
                  checked={eventDetails.selectedEquipment[item.id] || false}
                  onCheckedChange={(checked) => {
                    onUpdate({
                      selectedEquipment: {
                        ...eventDetails.selectedEquipment,
                        [item.id]: checked as boolean
                      }
                    });
                  }}
                />
                <Label htmlFor={item.id} className="text-sm leading-none pt-0.5">
                  {item.name}
                  <span className="block text-xs text-muted-foreground mt-1">
                    ₹{item.costPerDay}/day
                  </span>
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Financials */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-2">Revenue Breakdown</h3>
          <p className="text-sm text-muted-foreground mb-4">All prices are set as cost per day. Calculations multiply by total days selected.</p>

          {estimate ? (
            <div>
              <div className="divide-y">
                {estimate.breakdown.map((b, i) => (
                  <div key={i} className="flex justify-between text-sm py-3">
                    <span className="text-muted-foreground">{b.label}</span>
                    <span className="font-medium">{eventCalculatorServiceV2.formatCurrency(b.value)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{eventCalculatorServiceV2.formatCurrency(estimate.subtotal)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-muted-foreground">Discount (%)</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={eventDetails.discountPercent || '0'}
                      onChange={(e) => onUpdate({ discountPercent: e.target.value })}
                      className="w-24"
                    />
                  </div>
                  <div className="font-semibold">{eventCalculatorServiceV2.formatCurrency(estimate.discountAmount)}</div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between items-center bg-gradient-to-r from-primary/5 to-primary/10 rounded-md p-3">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary">{eventCalculatorServiceV2.formatCurrency(estimate.finalPrice)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Provide event dates and requirements to see estimated costs.</div>
          )}
        </CardContent>
      </Card>


    </div>
  );
};

export default EventConfiguration;