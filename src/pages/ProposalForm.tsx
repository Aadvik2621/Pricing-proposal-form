import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { adminService } from "@/services/adminService";
import { submissionService } from "@/services/submissionService";
import { calculationService } from "@/services/calculationService";
import { ProposalFormData, StateCity, VehicleQuantity } from "@/types/proposal";
import BasicInformation from "@/components/proposal/BasicInformation";
import LocationSection from "@/components/proposal/LocationSection";
import VehiclesSection from "@/components/proposal/VehiclesSection";
import StaffingSection from "@/components/proposal/StaffingSection";
import FinancialsSection from "@/components/proposal/FinancialsSection";
import TermsSection from "@/components/proposal/TermsSection";

const ProposalForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ProposalFormData>({
    preparedBy: "",
    email: "",
    customerName: "",
    customerSegment: "Government",
    requirementType: "Medu ERS",
    locations: [{ state: "", cities: [] }],
    vehicleCondition: "New",
    vehiclesWithin: { bls: 0, als: 0, pt: 0 },
    vehiclesBeyond: { bls: 0, als: 0, pt: 0 },
    driversIncluded: true,
    driverCount: 0,
    driverExperience: "0-2",
    paramedicsIncluded: true,
    paramedicCount: 0,
    paramedicExperience: "0-2",
    indicativeStartMonth: "",
    specialRequirements: "",
    billingPattern: "Per Trip",
    expectedUsage: "0",
    expectedRevenue: "₹0",
    otherRevenue: "",
    discount: "0",
    finalRevenue: "₹0",
    contractDuration: "",
    dieselIncluded: false,
    maintenanceIncluded: false,
    otherInclusion: "",
    termsOfPayment: "",
    riskFactors: "",
  });

  // Auto-calculate expected revenue and final revenue
  useEffect(() => {
    const settings = adminService.getSettings();
    const revenue = calculationService.calculateExpectedRevenue(
      formData.vehiclesWithin,
      formData.vehiclesBeyond,
      formData.driverExperience,
      formData.paramedicExperience,
      formData.expectedUsage,
      settings.costs,
      formData.driverCount,
      formData.paramedicCount
    );
    
    const finalRevenue = calculationService.calculateFinalRevenue(revenue, formData.discount);
    
    setFormData(prev => ({
      ...prev,
      expectedRevenue: calculationService.formatCurrency(revenue),
      finalRevenue: calculationService.formatCurrency(finalRevenue),
    }));
  }, [
    formData.vehiclesWithin,
    formData.vehiclesBeyond,
    formData.driverExperience,
    formData.paramedicExperience,
    formData.expectedUsage,
    formData.driverCount,
    formData.paramedicCount,
    formData.discount,
  ]);

  const updateFormData = (updates: Partial<ProposalFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    // Email authorization check
    if (!adminService.isEmailAllowed(formData.email)) {
      toast({
        title: "Access Denied",
        description: "Your email is not authorized to submit proposals. Please contact the administrator for access.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Save locally
      const submission = submissionService.saveLocally(formData);

      // Try to submit to Google Sheets
      const settings = adminService.getSettings();
      if (settings.googleSheetUrl) {
        await submissionService.submitToGoogleSheets(formData, settings.googleSheetUrl);
      }

      toast({
        title: "Success!",
        description: "Your proposal has been submitted successfully.",
      });

      // Navigate to confirmation page
      navigate(`/confirmation?id=${submission.id}`);
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Submission Error",
        description: "There was an error submitting your proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <Card className="shadow-2xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-white py-8">
              <CardTitle className="text-4xl text-center font-bold tracking-tight">
                Proposal Submission Form
              </CardTitle>
              <p className="text-center text-white/90 mt-2 text-sm">
                Fill in the details below to submit your proposal
              </p>
            </CardHeader>

            <CardContent className="p-10 bg-gradient-to-b from-background to-secondary/5">
              <form onSubmit={handleSubmit} className="space-y-8">
                <BasicInformation formData={formData} updateFormData={updateFormData} />
                <LocationSection formData={formData} updateFormData={updateFormData} />
                <VehiclesSection formData={formData} updateFormData={updateFormData} />
                <StaffingSection formData={formData} updateFormData={updateFormData} />
                <FinancialsSection formData={formData} updateFormData={updateFormData} />
                <TermsSection formData={formData} updateFormData={updateFormData} />

                <div className="flex justify-center pt-6">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="gap-2 bg-gradient-primary hover:opacity-90 transition-opacity min-w-[200px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5" />
                        Submit Proposal
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ProposalForm;
