import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Send, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialogNavigation } from "@/components/AlertDialogNavigation";
import { useNavigation } from "@/hooks/use-navigation";
import Stepper from "@/components/ui/Stepper";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { adminServiceV2 } from "@/services/adminServiceV2";
import { submissionServiceV2 } from "@/services/submissionServiceV2";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import { ProposalFormDataV2, ProposalSubmissionV2, RequirementType } from "@/types/proposalV2";
import { SiteData, InclusionCosts } from "@/types/site";
import { AdminCosts } from "@/types/proposal";
import { Checkbox } from "@/components/ui/checkbox";
import SiteSection from "@/components/proposal/SiteSection";
import MeduAlertForm from "@/components/proposal/MeduAlertForm";
import MeduClinicForm from "@/components/proposal/MeduClinicForm";
import EventConfiguration from "@/components/proposal/EventConfiguration";
import { eventServiceV2 } from "@/services/eventServiceV2";
import { reviewService } from "@/services/reviewService";

const ProposalFormV2: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isNavigating, showExitDialog, setShowExitDialog, handleNavigation } = useNavigation();
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const steps = ["Basic Information", "Sites & Settings", "Additional Information"];
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([false, false, false]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);
  
  const isMounted = React.useRef(true);

  // Cleanup effect
  React.useEffect(() => {
    isMounted.current = true;
    
    return () => {
      isMounted.current = false;
      setIsSubmitting(false);
      setShowExitDialog(false);
      setIsCleaningUp(false);
    };
  }, []);

  // Cleanup function for form resources
  const cleanupForm = React.useCallback(async () => {
    setIsCleaningUp(true);
    try {
      // Add any cleanup tasks here (e.g., closing connections, clearing caches)
      await new Promise(resolve => setTimeout(resolve, 50));
    } finally {
      setIsCleaningUp(false);
    }
  }, []);
  
  // Map step index to tab key
  const stepToTab: ('basic' | 'sites' | 'additional')[] = ['basic', 'sites', 'additional'];
  const activeTab = stepToTab[activeStep];
  const setActiveTab = (tab: 'basic' | 'sites' | 'additional') => setActiveStep(stepToTab.indexOf(tab));
  
  const [formData, setFormData] = useState<ProposalFormDataV2>({
    preparedBy: user?.name || "",
    email: user?.email || "",
    customerName: "",
    customerSegment: "Government",
    requirementTypes: [],
    vehicleCondition: "New",
    sites: [createEmptySite()],
    totalRevenue: 0,
    totalMonthlyRevenue: 0,
    discountPercent: "0",
    discountAmount: 0,
    finalRevenue: 0,
    finalMonthlyRevenue: 0,
    termsOfPayment: "",
    riskFactors: ""
  });

  const [adminCosts, setAdminCosts] = useState<AdminCosts | null>(null);
  const [inclusionCosts, setInclusionCosts] = useState<InclusionCosts | null>(null);
  const [validationErrors, setValidationErrors] = useState<any>({});

  function createEmptySite(): SiteData {
    return {
      id: crypto.randomUUID(),
      siteName: "",
      state: "",
      cities: [],
      city: "",
      vehiclesWithin: { bls: 0, als: 0, pt: 0 },
      vehiclesBeyond: { bls: 0, als: 0, pt: 0 },
      driversIncluded: true,
      driverCount: 0,
      driverExperience: "0-2",
      paramedicsIncluded: true,
      paramedicCount: 0,
      paramedicExperience: "0-2",
      indicativeStartMonth: "",
      billingPattern: "Per Trip",
      dieselIncluded: false,
      maintenanceIncluded: false,
      otherInclusions: "",
      specialRequirements: "",
      monthlyRevenue: 0
      ,
      contractDuration: ""
    };
  }

  useEffect(() => {
    const settings = adminServiceV2.getSettings();
    setAdminCosts(settings.costs);
    setInclusionCosts(adminServiceV2.getInclusionCosts());
  }, []);

  // Load editing proposal if passed via navigation state
  useEffect(() => {
    try {
      const editProposal = location.state?.editProposal as ProposalSubmissionV2 | undefined;
      if (editProposal && editProposal.id) {
        console.log("Loading proposal for editing:", editProposal.id);
        setIsEditMode(true);
        setEditingProposalId(editProposal.id);
        
        // Use setTimeout to defer the state update and prevent blocking
        setTimeout(() => {
          setFormData(editProposal);
          toast({
            title: "Editing Proposal",
            description: "Make your changes and resubmit when ready.",
          });
        }, 0);
      }
    } catch (error) {
      console.error("Error loading editing proposal:", error);
      toast({
        title: "Error",
        description: "Failed to load proposal for editing.",
        variant: "destructive",
      });
    }
  }, [location.state]);

  useEffect(() => {
    // Calculate monthly revenue from all sites
    const totalMonthlyRevenue = formData.sites.reduce((sum, site) => sum + (site.monthlyRevenue || 0), 0);

    // Calculate revenue from sites (annualized) and include Medu Alert total if present
    const totalRevenueFromSites = totalMonthlyRevenue * 12;
    const meduAlertTotal = formData.meduAlert?.grandTotal || 0;
    const totalRevenue = totalRevenueFromSites + meduAlertTotal;

    // Calculate global discount (applies to overall proposal total)
    const discountPercent = parseFloat(formData.discountPercent) || 0;
    const discountAmount = Math.round((totalRevenue * discountPercent) / 100);

    // Calculate final revenues
    const finalMonthlyRevenue = totalMonthlyRevenue * (1 - discountPercent / 100);
    const finalRevenue = totalRevenue - discountAmount;

    setFormData(prev => ({
      ...prev,
      totalMonthlyRevenue,
      totalRevenue,
      discountAmount,
      finalMonthlyRevenue,
      finalRevenue
    }));
  }, [formData.sites, formData.discountPercent, formData.meduAlert]);

  const updateFormData = (updates: Partial<ProposalFormDataV2>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };

  const handleConfirmNavigation = React.useCallback(async () => {
    if (isNavigating || isCleaningUp) return;
    
    try {
      await cleanupForm();
      await handleNavigation('/', { replace: true });
    } catch (error) {
      console.error('Navigation error:', error);
      setShowExitDialog(false);
    }
  }, [isNavigating, isCleaningUp, cleanupForm, handleNavigation]);

  // Handle back navigation
  const handleBack = React.useCallback(async () => {
    if (isNavigating || isCleaningUp) return;

    if (hasUnsavedChanges) {
      setShowExitDialog(true);
    } else {
      try {
        await cleanupForm();
        navigate(-1);
      } catch (error) {
        console.error('Navigation error:', error);
        toast({
          title: "Error",
          description: "Failed to navigate back. Please try again.",
          variant: "destructive",
        });
      }
    }
  }, [hasUnsavedChanges, isNavigating, isCleaningUp, cleanupForm, navigate]);

  const updateSite = (siteIndex: number, updates: Partial<SiteData>) => {
    const newSites = [...formData.sites];
    newSites[siteIndex] = { ...newSites[siteIndex], ...updates };
    updateFormData({ sites: newSites });

    // Clear site-level validation error if user filled the missing field
    if (updates.siteName && validationErrors?.sites && validationErrors.sites[siteIndex] && validationErrors.sites[siteIndex].siteName) {
      const newSiteErrors = { ...(validationErrors.sites || {}) };
      delete newSiteErrors[siteIndex].siteName;
      // if no more flags for that site, remove the site entry
      if (Object.keys(newSiteErrors[siteIndex] || {}).length === 0) {
        delete newSiteErrors[siteIndex];
      }
      setValidationErrors({ ...(validationErrors || {}), sites: newSiteErrors });
    }
  };

  const handleMeduAlertUpdate = (updates: Partial<ProposalFormDataV2['meduAlert']>) => {
    const newMedu = { ...(formData.meduAlert || {}), ...updates };
    updateFormData({ meduAlert: newMedu });
    // Clear meduAlert validation errors if corrected
    if (updates.employeesCovered && updates.employeesCovered > 0 && validationErrors?.meduAlert?.employeesCovered) {
      const newMeduErrors = { ...(validationErrors?.meduAlert || {}) };
      delete newMeduErrors.employeesCovered;
      setValidationErrors({ ...(validationErrors || {}), meduAlert: newMeduErrors });
    }
  };

  const handleMeduClinicUpdate = (updates: Partial<ProposalFormDataV2['meduClinic']>) => {
    const newClinic = { ...(formData.meduClinic || {}), ...updates };
    updateFormData({ meduClinic: newClinic });
    // clear any meduClinic validation errors if present (example)
    if (updates.clientCompanyName && validationErrors?.meduClinic?.clientCompanyName) {
      const newErrors = { ...(validationErrors?.meduClinic || {}) };
      delete newErrors.clientCompanyName;
      setValidationErrors({ ...(validationErrors || {}), meduClinic: newErrors });
    }
  };

  const addSite = () => {
    updateFormData({
      sites: [...formData.sites, createEmptySite()],
    });
  };

  const removeSite = (siteIndex: number) => {
    const newSites = formData.sites.filter((_, i) => i !== siteIndex);
    updateFormData({ sites: newSites });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;
    setIsSubmitting(true);

    // Reset validation errors
    setValidationErrors({});
    const errors: Record<string, any> = {};
    const errorMessages: string[] = [];

    // Basic validation
    if (!formData.customerName) {
      errors.customerName = true;
      errorMessages.push("Customer Name is required");
    }
    if (!formData.preparedBy) {
      errors.preparedBy = true;
      errorMessages.push("Prepared By is required");
    }
    if (!formData.email) {
      errors.email = true;
      errorMessages.push("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = true;
      errorMessages.push("Please enter a valid email address");
    }

    // Validate sites for Medu ERS/H
    if (formData.requirementTypes.includes("Medu ERS") || formData.requirementTypes.includes("Medu H")) {
      const siteErrors: Record<number, any> = {};
      formData.sites.forEach((site, index) => {
        const siteError: any = {};
        if (!site.siteName) {
          siteError.siteName = true;
          errorMessages.push(`Site ${index + 1}: Site Name is required`);
        }
        // Vehicle validation: at least one vehicle type should have a count > 0
        const totalVehicles = (site.vehiclesWithin?.bls || 0) + (site.vehiclesWithin?.als || 0) + (site.vehiclesWithin?.pt || 0)
          + (site.vehiclesBeyond?.bls || 0) + (site.vehiclesBeyond?.als || 0) + (site.vehiclesBeyond?.pt || 0);
        if (totalVehicles <= 0) {
          siteError.vehicles = true;
          errorMessages.push(`Site ${index + 1}: Please specify at least one vehicle.`);
        }
        // Staffing validation
        if (site.driversIncluded && (!site.driverCount || site.driverCount <= 0)) {
          siteError.driverCount = true;
          errorMessages.push(`Site ${index + 1}: Please specify the number of drivers.`);
        }
        if (site.paramedicsIncluded && (!site.paramedicCount || site.paramedicCount <= 0)) {
          siteError.paramedicCount = true;
          errorMessages.push(`Site ${index + 1}: Please specify the number of paramedics.`);
        }
        
        if (Object.keys(siteError).length > 0) {
          siteErrors[index] = siteError;
        }
      });
      if (Object.keys(siteErrors).length > 0) {
        errors.sites = siteErrors;
      }
    }
    
    // Medu Clinic validations
    if (formData.requirementTypes.includes("Medu Clinic")) {
      const mc = formData.meduClinic;
      const meduClinicErrors: any = {};
      if (!mc?.clientCompanyName) {
        meduClinicErrors.clientCompanyName = true;
        errorMessages.push("Client Company Name is required for Medu Clinic");
      }
      if (!mc?.contractStartDate) {
        meduClinicErrors.contractStartDate = true;
        errorMessages.push("Contract Start Date is required for Medu Clinic");
      }
      if (!mc?.contractEndDate) {
        meduClinicErrors.contractEndDate = true;
        errorMessages.push("Contract End Date is required for Medu Clinic");
      }
      if ((mc?.discountPercent || 0) > 100) {
        meduClinicErrors.discountPercent = true;
        errorMessages.push("Discount percent cannot exceed 100% for Medu Clinic.");
      }
      if (Object.keys(meduClinicErrors).length > 0) {
        errors.meduClinic = meduClinicErrors;
      }
    }

    // Event validations
    if (formData.requirementTypes.includes("Event")) {
      const event = formData.eventDetails;
      const eventErrors: any = {};
      if (!event?.eventName) {
        eventErrors.eventName = true;
        errorMessages.push("Event Name is required");
      }
      if (!event?.eventDate) {
        eventErrors.eventDate = true;
        errorMessages.push("Event Date is required");
      }
      if (!event?.location) {
        eventErrors.location = true;
        errorMessages.push("Event Location is required");
      }
      if (Object.keys(eventErrors).length > 0) {
        errors.eventDetails = eventErrors;
      }
    }

    // Medu Alert validations
    if (formData.requirementTypes.includes("Medu Alert")) {
      const ma = formData.meduAlert;
      const meduAlertErrors: any = {};
      if (!ma?.clientCompanyName) {
        meduAlertErrors.clientCompanyName = true;
        errorMessages.push("Client Company Name is required for Medu Alert");
      }
      if (!ma?.employeesCovered || ma.employeesCovered <= 0) {
        meduAlertErrors.employeesCovered = true;
        setValidationErrors({ ...(validationErrors || {}), meduAlert: meduAlertErrors });
        toast({
          title: "Validation Error",
          description: "Please enter a valid number of employees for Medu Alert (must be > 0).",
          variant: "destructive",
        });
        return;
      }
      if ((ma.discountPercent || 0) > 100) {
        meduAlertErrors.discountPercent = true;
        setValidationErrors({ ...(validationErrors || {}), meduAlert: meduAlertErrors });
        toast({
          title: "Validation Error",
          description: "Discount percent cannot exceed 100%.",
          variant: "destructive",
        });
        return;
      }
    }

    // If there are any validation errors, show them and return
    if (errorMessages.length > 0) {
      setValidationErrors(errors);
      toast({
        title: "Validation Errors",
        description: errorMessages.join("\n"),
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      let submission: ProposalSubmissionV2;
      
      if (isEditMode && editingProposalId) {
        // Resubmit existing proposal
        submission = {
          ...formData,
          id: editingProposalId,
          userId: user?.id || "",
          submittedAt: (formData as any).submittedAt || new Date().toISOString(),
          lastModified: new Date().toISOString(),
        } as ProposalSubmissionV2;
        
        await reviewService.resubmitProposal(submission, user?.id || "");
        
        toast({
          title: "Success!",
          description: "Your proposal has been resubmitted successfully.",
        });
      } else {
        // New submission
        submission = await submissionServiceV2.submitProposal(formData, user?.id || "");
        const settings = adminServiceV2.getSettings();
        
        if (settings.googleSheetUrl) {
          await submissionServiceV2.submitToGoogleSheets(formData, settings.googleSheetUrl);
        }

        toast({
          title: "Success!",
          description: "Your proposal has been submitted successfully.",
        });
      }

      navigate(`/confirmation?id=${submission.id}`);
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Submission Error",
        description: error instanceof Error ? error.message : "There was an error submitting your proposal. Please try again.",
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
          <Stepper
            steps={steps}
            currentStep={activeStep}
            completed={completedSteps}
            onStepClick={(idx) => {
              if (completedSteps[idx] || idx === activeStep) setActiveStep(idx);
            }}
          />
          <Button
            onClick={handleBack}
            variant="ghost"
            className="mb-6"
            disabled={isNavigating || isCleaningUp}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <AlertDialogNavigation
            open={showExitDialog}
            onOpenChange={(open) => {
              if (!open && !isNavigating) {
                setShowExitDialog(false);
              }
            }}
            isNavigating={isNavigating}
            onConfirm={async () => {
              if (isNavigating || isCleaningUp) return;
              
              try {
                await cleanupForm();
                const success = await handleNavigation("/", { replace: true });
                if (!success) {
                  toast({
                    title: "Navigation Error",
                    description: "Failed to return to dashboard. Please try again.",
                    variant: "destructive",
                  });
                }
              } catch (error) {
                console.error('Navigation error:', error);
                setShowExitDialog(false);
                toast({
                  title: "Navigation Error",
                  description: "An unexpected error occurred. Please try again.",
                  variant: "destructive",
                });
              }
            }}
          />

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
                {/* Form Tabs */}
                <div className="flex space-x-4 border-b">
                  <button
                    type="button"
                    onClick={() => setActiveTab('basic')}
                    className={`pb-2 px-4 font-medium transition-colors ${
                      activeTab === 'basic'
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    Basic Information
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sites')}
                    className={`pb-2 px-4 font-medium transition-colors ${
                      activeTab === 'sites'
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    Sites & Services
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('additional')}
                    className={`pb-2 px-4 font-medium transition-colors ${
                      activeTab === 'additional'
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    Additional Information
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'basic' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-primary">Basic Information</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="preparedBy">Prepared By</Label>
                        <Input
                          id="preparedBy"
                          value={formData.preparedBy}
                          onChange={(e) => updateFormData({ preparedBy: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => updateFormData({ email: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="customerName">Customer Name</Label>
                        <Input
                          id="customerName"
                          value={formData.customerName}
                          onChange={(e) => updateFormData({ customerName: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="customerSegment">Customer Segment</Label>
                        <Select
                          value={formData.customerSegment}
                          onValueChange={(value) => updateFormData({ customerSegment: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Government">Government</SelectItem>
                            <SelectItem value="Corporate">Corporate</SelectItem>
                            <SelectItem value="Individual">Individual</SelectItem>
                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                            <SelectItem value="Others">Others</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-4">
                        <Label>Requirement Types</Label>
                        <Card className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {[
                              "Medu ERS",
                              "Medu Clinic",
                              "Medu Alert",
                              "Medu H",
                              "Event"
                            ].map((type) => (
                              <div key={type} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`type-${type.toLowerCase().replace(/\s+/g, '-')}`}
                                  checked={formData.requirementTypes.includes(type as RequirementType)}
                                  onCheckedChange={(checked) => {
                                    const types = checked
                                      ? [...formData.requirementTypes, type as RequirementType]
                                      : formData.requirementTypes.filter(t => t !== type);

                                    if (checked && type === "Event" && !formData.eventDetails) {
                                      updateFormData({
                                        requirementTypes: types,
                                        eventDetails: {
                                          eventName: "",
                                          eventDate: "",
                                          contactPersonName: "",
                                          contactPersonPhone: "",
                                          organizerName: "",
                                          location: { state: "", city: "", area: "" },
                                          dates: {
                                            fromDate: "",
                                            toDate: "",
                                            totalDays: 0
                                          },
                                          ambulanceRequirements: [],
                                          staffRequirements: {
                                            drivers: 0,
                                            paramedics: 0,
                                            doctors: 0,
                                            nurses: 0
                                          },
                                          selectedEquipment: {},
                                        }
                                      });
                                    } else if (checked && type === "Medu Alert" && !formData.meduAlert) {
                                      // initialize meduAlert data when product selected
                                      updateFormData({
                                        requirementTypes: types,
                                        meduAlert: {
                                          clientCompanyName: "",
                                          employeesCovered: 0,
                                          ratePerPerson: adminServiceV2.getSettings().meduAlertRatePerPerson ?? 0,
                                          durationYears: 1,
                                          discountPercent: 0,
                                          baseTotal: 0,
                                          discountValue: 0,
                                          netTotal: 0,
                                          grandTotal: 0,
                                        }
                                      });
                                    } else {
                                      updateFormData({ requirementTypes: types });
                                    }
                                  }}
                                />
                                <Label
                                  htmlFor={`type-${type.toLowerCase().replace(/\s+/g, '-')}`}
                                  className="cursor-pointer"
                                >
                                  {type}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </Card>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="vehicleCondition">Vehicle Condition</Label>
                        <Select
                          value={formData.vehicleCondition}
                          onValueChange={(value) => updateFormData({ vehicleCondition: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="New">New</SelectItem>
                            <SelectItem value="Used">Used</SelectItem>
                            <SelectItem value="Mix">Mix</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'sites' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-primary">Sites & Services</h2>
                      <Button
                        type="button"
                        onClick={addSite}
                        className="gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add Site
                      </Button>
                    </div>

                    {/* Show Site sections only for Medu ERS / Medu H (do not auto-populate for Medu Clinic) */}
                    {(formData.requirementTypes.includes("Medu ERS") || formData.requirementTypes.includes("Medu H")) && (
                      <>
                        {formData.sites.map((site, index) => (
                          <SiteSection
                            key={site.id}
                            site={site}
                            siteIndex={index}
                            totalSites={formData.sites.length}
                            onUpdate={updateSite}
                            onRemove={removeSite}
                            adminCosts={adminCosts}
                            inclusionCosts={inclusionCosts}
                            errors={validationErrors?.sites?.[index]}
                          />
                        ))}
                      </>
                    )}

                    {/* Medu Alert: render its configuration under Sites & Services when selected */}
                    {formData.requirementTypes.includes("Medu Alert") && formData.meduAlert && (
                      <div>
                        <MeduAlertForm
                          meduAlert={formData.meduAlert}
                          onUpdate={handleMeduAlertUpdate}
                          errors={validationErrors?.meduAlert}
                        />
                      </div>
                    )}

                    {/* Medu Clinic: separate clinic configuration page under Sites & Services when selected */}
                    {formData.requirementTypes.includes("Medu Clinic") && (
                      <div>
                        <MeduClinicForm
                          meduClinic={formData.meduClinic}
                          onUpdate={handleMeduClinicUpdate}
                          errors={validationErrors?.meduClinic}
                        />
                      </div>
                    )}

                    {/* Show Event Configuration */}
                    {formData.requirementTypes.includes("Event") && formData.eventDetails && (
                      <EventConfiguration
                        eventDetails={formData.eventDetails}
                        eventConfig={eventServiceV2.getSettings() as any}
                        onUpdate={(updates) => {
                          updateFormData({
                            eventDetails: {
                              ...formData.eventDetails!,
                              ...updates
                            }
                          });
                        }}
                        errors={validationErrors?.eventDetails}
                        siteIndex={0}
                        totalSites={1}
                        site={formData.sites[0]}
                      />
                    )}

                    {/* Financial Summary & Discount Section */}
                    <Card className="mt-6 bg-gradient-to-br from-primary/5 to-secondary/5">
                      <CardHeader>
                        <CardTitle className="text-xl">Financial Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Monthly Revenue */}
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                          <div>
                            <p className="text-sm text-muted-foreground">Total Monthly Revenue</p>
                            <p className="text-xs text-muted-foreground mt-1">Sum of all sites and services</p>
                          </div>
                          <p className="text-2xl font-bold text-primary">
                            {calculationServiceV2.formatCurrency(formData.totalMonthlyRevenue || 0)}
                          </p>
                        </div>

                        {/* Discount Percentage Field */}
                        <div className="space-y-2 p-3 bg-white rounded-lg">
                          <Label htmlFor="discountPercent" className="text-base font-semibold">
                            Apply Discount
                          </Label>
                          <select
                            id="discountPercent"
                            value={formData.discountPercent || "0"}
                            onChange={(e) => updateFormData({ discountPercent: e.target.value })}
                            className="flex h-12 w-full rounded-md border-2 border-primary/20 bg-background px-4 py-2 text-base font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                          >
                            <option value="0">0% - No Discount</option>
                            <option value="1">1%</option>
                            <option value="2">2%</option>
                            <option value="3">3%</option>
                            <option value="4">4%</option>
                            <option value="5">5%</option>
                            <option value="6">6%</option>
                            <option value="7">7%</option>
                            <option value="8">8%</option>
                            <option value="9">9%</option>
                            <option value="10">10%</option>
                            <option value="11">11%</option>
                            <option value="12">12%</option>
                            <option value="13">13%</option>
                            <option value="14">14%</option>
                            <option value="15">15%</option>
                            <option value="16">16%</option>
                            <option value="17">17%</option>
                            <option value="18">18%</option>
                            <option value="19">19%</option>
                            <option value="20">20%</option>
                            <option value="21">21%</option>
                            <option value="22">22%</option>
                            <option value="23">23%</option>
                            <option value="24">24%</option>
                            <option value="25">25%</option>
                          </select>
                          <p className="text-sm text-muted-foreground">
                            Select discount percentage (0-25%). Applied to monthly revenue.
                          </p>
                        </div>

                        {/* Show discount calculation if discount > 0 */}
                        {formData.discountPercent && Number(formData.discountPercent) > 0 && (
                          <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-200">
                            <div>
                              <p className="text-sm font-medium text-red-700">Discount Amount</p>
                              <p className="text-xs text-red-600 mt-1">
                                {formData.discountPercent}% of {calculationServiceV2.formatCurrency(formData.totalMonthlyRevenue || 0)}
                              </p>
                            </div>
                            <p className="text-xl font-bold text-red-600">
                              - {calculationServiceV2.formatCurrency(formData.discountAmount || 0)}
                            </p>
                          </div>
                        )}

                        {/* Final Monthly Revenue */}
                        <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border-2 border-green-300">
                          <div>
                            <p className="text-base font-semibold text-green-800">Final Monthly Revenue</p>
                            <p className="text-sm text-green-700 mt-1">After discount applied</p>
                          </div>
                          <p className="text-3xl font-bold text-green-600">
                            {calculationServiceV2.formatCurrency(formData.finalMonthlyRevenue || 0)}
                          </p>
                        </div>

                        {/* Total Contract Value */}
                        <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border-2 border-blue-300">
                          <div>
                            <p className="text-base font-semibold text-blue-800">Total Contract Value</p>
                            <p className="text-sm text-blue-700 mt-1">
                              Final Monthly Revenue × Contract Duration
                            </p>
                          </div>
                          <p className="text-3xl font-bold text-blue-600">
                            {calculationServiceV2.formatCurrency(formData.finalRevenue || 0)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {activeTab === 'additional' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-primary">Additional Information</h2>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="termsOfPayment">Terms of Payment</Label>
                        <Textarea
                          id="termsOfPayment"
                          value={formData.termsOfPayment}
                          onChange={(e) => updateFormData({ termsOfPayment: e.target.value })}
                          rows={3}
                          placeholder="Enter payment terms"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="riskFactors">Risk Factors / Notes</Label>
                        <Textarea
                          id="riskFactors"
                          value={formData.riskFactors}
                          onChange={(e) => updateFormData({ riskFactors: e.target.value })}
                          rows={3}
                          placeholder="Enter any risk factors or notes"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step Navigation & Actions */}
                <div className="flex justify-between pt-6">
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  >
                    Back
                  </Button>
                  {activeStep < steps.length - 1 ? (
                    <Button
                      type="button"
                      size="lg"
                      onClick={() => setActiveStep((s) => Math.min(steps.length - 1, s + 1))}
                    >
                      Next
                    </Button>
                  ) : (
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
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ProposalFormV2;