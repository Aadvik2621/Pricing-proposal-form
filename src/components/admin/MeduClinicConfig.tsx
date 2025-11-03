import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props {
  meduClinic?: { doctorCostPerShift?: number; nurseCostPerShift?: number; equipment?: { name: string; cost: number }[] };
  onUpdate: (updates: any) => void;
}

const MeduClinicConfig: React.FC<Props> = ({ meduClinic, onUpdate }) => {
  const [local, setLocal] = useState(meduClinic || { doctorCostPerShift: 2000, nurseCostPerShift: 1000, equipment: [] });
  const [newName, setNewName] = useState("");
  const [newCost, setNewCost] = useState<number | "">("");

  const addEquipment = () => {
    if (!newName || !newCost) return;
    const eq = { name: newName, cost: Number(newCost) };
    const equipment = [...(local.equipment || []), eq];
    const updated = { ...local, equipment };
    setLocal(updated);
    onUpdate(updated);
    setNewName("");
    setNewCost("");
  };

  const deleteEquipment = (name: string) => {
    const equipment = (local.equipment || []).filter(e => e.name !== name);
    const updated = { ...local, equipment };
    setLocal(updated);
    onUpdate(updated);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold">Medu Clinic Setup</h3>
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div className="space-y-2">
          <Label>Doctor Cost per Shift (₹)</Label>
          <Input type="number" value={local.doctorCostPerShift || 0} onChange={(e) => { const v = Number(e.target.value || 0); setLocal({ ...local, doctorCostPerShift: v }); onUpdate({ ...local, doctorCostPerShift: v }); }} />
        </div>
        <div className="space-y-2">
          <Label>Nurse Cost per Shift (₹)</Label>
          <Input type="number" value={local.nurseCostPerShift || 0} onChange={(e) => { const v = Number(e.target.value || 0); setLocal({ ...local, nurseCostPerShift: v }); onUpdate({ ...local, nurseCostPerShift: v }); }} />
        </div>
      </div>

      <div className="mt-6">
        <h4 className="font-medium">Equipment List</h4>
        <div className="space-y-2 mt-3">
          {(local.equipment || []).map(eq => (
            <div key={eq.name} className="flex items-center justify-between border p-2 rounded">
              <div>{eq.name} — ₹{eq.cost}</div>
              <Button variant="ghost" onClick={() => deleteEquipment(eq.name)}>Delete</Button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-3">
          <Input placeholder="Equipment name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Input placeholder="Cost" type="number" value={newCost as any} onChange={(e) => setNewCost(e.target.value ? Number(e.target.value) : "")} />
          <Button onClick={addEquipment}>Add</Button>
        </div>
      </div>
    </Card>
  );
};

export default MeduClinicConfig;
