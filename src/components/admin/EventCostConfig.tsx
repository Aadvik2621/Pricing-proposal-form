import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Save } from "lucide-react";
import { adminServiceV2 } from "@/services/adminServiceV2";
import { toast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  VehicleCostConfig,
  StaffCostConfig,
  EventEquipmentItem,
  EventConfig,
  AmbulanceType
} from "@/types/event";

const EventCostConfig: React.FC = () => {
  const [config, setConfig] = useState<EventConfig>(() => {
    return adminServiceV2.getEventConfig();
  });

  const handleSave = () => {
    try {
      adminServiceV2.saveEventConfig(config);
      toast({
        title: "Success",
        description: "Event configuration saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save event configuration.",
        variant: "destructive",
      });
    }
  };

  const updateVehicleCost = (type: AmbulanceType, costPerDay: number) => {
    setConfig((prev) => ({
      ...prev,
      vehicleCosts: prev.vehicleCosts.map((vc) =>
        vc.type === type ? { ...vc, costPerDay } : vc
      ),
    }));
  };

  const updateStaffCost = (type: StaffCostConfig["type"], costPerDay: number) => {
    setConfig((prev) => ({
      ...prev,
      staffCosts: prev.staffCosts.map((sc) =>
        sc.type === type ? { ...sc, costPerDay } : sc
      ),
    }));
  };

  const addEquipment = () => {
    const newEquipment: EventEquipmentItem = {
      id: crypto.randomUUID(),
      name: "",
      costPerDay: 0,
      isActive: true,
    };
    setConfig((prev) => ({
      ...prev,
      equipment: [...prev.equipment, newEquipment],
    }));
  };

  const updateEquipment = (id: string, updates: Partial<EventEquipmentItem>) => {
    setConfig((prev) => ({
      ...prev,
      equipment: prev.equipment.map((eq) =>
        eq.id === id ? { ...eq, ...updates } : eq
      ),
    }));
  };

  const removeEquipment = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      equipment: prev.equipment.filter((eq) => eq.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Vehicle Costs */}
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Costs (Per Day)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Cost per Day (INR)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {config.vehicleCosts.map((vehicle) => (
                <TableRow key={vehicle.type}>
                  <TableCell>{vehicle.type}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={vehicle.costPerDay}
                      onChange={(e) =>
                        updateVehicleCost(
                          vehicle.type,
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-32"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Staff Costs */}
      <Card>
        <CardHeader>
          <CardTitle>Staff Costs (Per Day)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Cost per Day (INR)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {config.staffCosts.map((staff) => (
                <TableRow key={staff.type}>
                  <TableCell className="capitalize">{staff.type}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={staff.costPerDay}
                      onChange={(e) =>
                        updateStaffCost(staff.type, parseFloat(e.target.value) || 0)
                      }
                      className="w-32"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Additional Equipment */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Additional Equipment (Per Day)</CardTitle>
          <Button onClick={addEquipment} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Equipment
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Equipment Name</TableHead>
                <TableHead>Cost per Day (INR)</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {config.equipment.map((equipment) => (
                <TableRow key={equipment.id}>
                  <TableCell>
                    <Input
                      value={equipment.name}
                      onChange={(e) =>
                        updateEquipment(equipment.id, { name: e.target.value })
                      }
                      placeholder="Enter equipment name"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={equipment.costPerDay}
                      onChange={(e) =>
                        updateEquipment(equipment.id, {
                          costPerDay: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeEquipment(equipment.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Tax Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Tax Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="taxPercent">Tax Percentage</Label>
            <Input
              type="number"
              id="taxPercent"
              value={config.taxPercent}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  taxPercent: parseFloat(e.target.value) || 0,
                }))
              }
              className="w-32"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="w-32">
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>
    </div>
  );
};

export default EventCostConfig;