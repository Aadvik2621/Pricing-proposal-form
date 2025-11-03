import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { adminServiceV2 } from "@/services/adminServiceV2";
import { AdminSettings } from "@/types/proposal";
import { InclusionCosts } from "@/types/site";
import CostConfiguration from "@/components/admin/CostConfiguration";
import EmailManagement from "@/components/admin/EmailManagement";
import GoogleSheetsConfig from "@/components/admin/GoogleSheetsConfig";
import InclusionCostConfig from "@/components/admin/InclusionCostConfig";
import SubmissionsView from "@/components/admin/SubmissionsView";
import EventCostConfig from "@/components/admin/EventCostConfig";
import MeduClinicConfig from "@/components/admin/MeduClinicConfig";

const AdminPanel = () => {
  const [settings, setSettings] = useState<AdminSettings>(adminServiceV2.getSettings());
  const [inclusionCosts, setInclusionCosts] = useState<InclusionCosts>(adminServiceV2.getInclusionCosts());
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    try {
      adminServiceV2.saveSettings(settings);
      adminServiceV2.saveInclusionCosts(inclusionCosts);
      toast({
        title: "Settings Saved",
        description: "Admin settings have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-end mb-6">
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2 bg-gradient-primary hover:opacity-90"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Settings"}
            </Button>
          </div>

          <Card className="shadow-2xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-white py-8">
              <CardTitle className="text-4xl text-center font-bold tracking-tight">
                Admin Panel
              </CardTitle>
              <p className="text-center text-white/90 mt-3 text-base">
                Configure costs, manage access control, and review all submissions
              </p>
            </CardHeader>

            <CardContent className="p-10 bg-gradient-to-b from-background to-secondary/5">
              <Tabs defaultValue="configuration" className="w-full">
                <TabsList className="grid w-full grid-cols-5 mb-8">
                    <TabsTrigger value="configuration">Configuration</TabsTrigger>
                    <TabsTrigger value="event">Event Costs</TabsTrigger>
                    <TabsTrigger value="inclusions">Inclusion Costs</TabsTrigger>
                    <TabsTrigger value="clinic">Medu Clinic</TabsTrigger>
                    <TabsTrigger value="submissions">Submitted Proposals</TabsTrigger>
                  </TabsList>

                <TabsContent value="configuration" className="space-y-8">
                  <CostConfiguration
                    costs={settings.costs}
                    onUpdate={(costs) => setSettings({ ...settings, costs })}
                  />

                  {/* Medu Alert rate configuration */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold">Medu Alert Configuration</h4>
                    <div className="max-w-md space-y-2">
                      <label className="block text-sm font-medium">Medu Alert Rate Per Person (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={settings.meduAlertRatePerPerson ?? 0}
                        onChange={(e) => setSettings({ ...settings, meduAlertRatePerPerson: Number(e.target.value) || 0 })}
                        className="w-full rounded-md border p-2"
                      />
                      <p className="text-sm text-muted-foreground">Rate used in Medu Alert proposals. Currency: ₹ (INR)</p>
                    </div>
                  </div>

                  <EmailManagement
                    allowedEmails={settings.allowedEmails}
                    onUpdate={(allowedEmails) => setSettings({ ...settings, allowedEmails })}
                  />

                  <GoogleSheetsConfig
                    googleSheetUrl={settings.googleSheetUrl}
                    onUpdate={(googleSheetUrl) => setSettings({ ...settings, googleSheetUrl })}
                  />
                </TabsContent>

                <TabsContent value="clinic" className="space-y-8">
                  <MeduClinicConfig meduClinic={settings.meduClinic} onUpdate={(meduClinic) => setSettings({ ...settings, meduClinic })} />
                </TabsContent>

                <TabsContent value="event" className="space-y-8">
                  <EventCostConfig />
                </TabsContent>

                <TabsContent value="inclusions" className="space-y-8">
                  <InclusionCostConfig
                    costs={inclusionCosts}
                    onUpdate={(costs) => setInclusionCosts(costs)}
                  />
                </TabsContent>

                <TabsContent value="submissions">
                  <SubmissionsView />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminPanel;
