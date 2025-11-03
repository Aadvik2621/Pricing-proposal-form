import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Download, Home, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { submissionService, ProposalSubmission } from "@/services/submissionService";
import { submissionServiceV2 } from "@/services/submissionServiceV2";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "@/hooks/use-toast";
import { useNavigation } from "@/hooks/use-navigation";

const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleNavigation } = useNavigation();
  
  // submission can be either the old shape (ProposalSubmission) or the V2 shape
  const [submission, setSubmission] = useState<ProposalSubmission | ProposalSubmissionV2 | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const fetchSubmission = async () => {
      setIsLoading(true);
      setError(null);
      
      const id = searchParams.get("id");
      if (!id) {
        setError("No submission ID provided");
        setIsLoading(false);
        return;
      }

      try {
        // Try V2 store first
        const dataV2 = await submissionServiceV2.getSubmission(id);
        if (dataV2) {
          setSubmission(dataV2);
          setIsLoading(false);
          return;
        }

        // Fallback to legacy store
        const data = submissionService.getSubmissionById(id);
        if (!data) {
          setError("Submission not found");
          setSubmission(null);
        } else {
          setSubmission(data);
        }
      } catch (error) {
        console.error('Error fetching submission:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch submission');
        setSubmission(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmission();
  }, [searchParams]);

  const handleDownloadPDF = async () => {
    if (!contentRef.current || !submission) return;

    setIsGeneratingPDF(true);
    toast({
      title: "Generating PDF",
      description: "Please wait while we prepare your proposal...",
    });

    try {
      // Wait for a small delay to ensure content is fully rendered
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Wait for images to load
      await Promise.all(
        Array.from(contentRef.current.getElementsByTagName("img"))
          .filter(img => !img.complete)
          .map(img => new Promise(resolve => {
            img.onload = img.onerror = resolve;
          }))
      );

      const canvas = await html2canvas(contentRef.current, {
        scale: 4, // Increased scale for much higher resolution
        useCORS: true,
        logging: true,
        backgroundColor: "#ffffff",
        windowWidth: contentRef.current.scrollWidth,
        windowHeight: contentRef.current.scrollHeight,
        onclone: (document, element) => {
          // Enhanced styles for better PDF quality
          const styles = document.createElement('style');
          styles.textContent = `
            * { 
              -webkit-font-smoothing: antialiased;
              -moz-osx-font-smoothing: grayscale;
            }
            h1 { 
              font-size: 28px !important;
              font-weight: 700 !important;
            }
            h3 { 
              font-size: 18px !important;
              font-weight: 600 !important;
            }
            .text-sm { 
              font-size: 14px !important;
              line-height: 1.5 !important;
            }
            .text-xs { 
              font-size: 12px !important;
              line-height: 1.5 !important;
            }
            p, div {
              line-height: 1.6 !important;
            }
          `;
          element.appendChild(styles);
        }
      });

      // Configure for A4 size with maximum quality
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: false,  // No compression for maximum quality
        precision: 32,    // Higher precision for better rendering
        putOnlyUsedFonts: true,
        floatPrecision: "smart"
      });
      
      // Convert to PNG with maximum quality
      const imgData = canvas.toDataURL("image/png", 1.0);

      // A4 dimensions with optimal margins
      const pageWidth = 210;  // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margin = 8;       // slightly smaller margin to fit more content
      
      // Available space
      const availableWidth = pageWidth - (2 * margin);
      const availableHeight = pageHeight - (2 * margin);

      // Calculate scaling to fit content on one page
      const contentRatio = canvas.height / canvas.width;
      const pageRatio = availableHeight / availableWidth;
      
      let finalWidth = availableWidth;
      let finalHeight = availableWidth * contentRatio;
      
      if (contentRatio > pageRatio) {
        finalHeight = availableHeight;
        finalWidth = availableHeight / contentRatio;
      }
      
      // Center the content on the page
      const xPosition = (pageWidth - finalWidth) / 2;
      const yPosition = (pageHeight - finalHeight) / 2;
      
      // Add the image with calculated dimensions
      pdf.addImage(imgData, "PNG", xPosition, yPosition, finalWidth, finalHeight, undefined, 'FAST');

      // Add metadata to the PDF
      pdf.setProperties({
        title: `Proposal for ${submission.customerName}`,
        subject: 'Proposal Submission',
        creator: 'Bid Builder Suite',
        author: submission.preparedBy,
        keywords: 'proposal, submission'
      });

      pdf.save(`proposal-${submission.customerName}.pdf`);
      
      toast({
        title: "Success!",
        description: "Your proposal has been downloaded successfully.",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getTotalVehicles = () => {
    if (!submission) return 0;

    // V2 shape has 'sites'
    if ((submission as ProposalSubmissionV2).sites) {
      const s = submission as ProposalSubmissionV2;
      return s.sites.reduce((sum, site) => {
        const within = (site.vehiclesWithin?.als || 0) + (site.vehiclesWithin?.bls || 0) + (site.vehiclesWithin?.pt || 0);
        const beyond = (site.vehiclesBeyond?.als || 0) + (site.vehiclesBeyond?.bls || 0) + (site.vehiclesBeyond?.pt || 0);
        return sum + within + beyond;
      }, 0);
    }

    // Legacy shape
    const legacy = submission as ProposalSubmission;
    const within = legacy.vehiclesWithin.als + legacy.vehiclesWithin.bls + legacy.vehiclesWithin.pt;
    const beyond = legacy.vehiclesBeyond.als + legacy.vehiclesBeyond.bls + legacy.vehiclesBeyond.pt;
    return within + beyond;
  };

  const isV2 = submission && (submission as ProposalSubmissionV2).sites !== undefined;

  const requirementDisplay = submission ? (
    isV2 
      ? (submission as ProposalSubmissionV2).requirementTypes?.join(", ") || "Not specified"
      : (submission as ProposalSubmission).requirementType || "Not specified"
  ) : "";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10 flex items-center justify-center p-4">
        <Card className="max-w-md shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">Loading submission...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10 flex items-center justify-center p-4">
        <Card className="max-w-md shadow-xl">
          <CardContent className="p-8 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg mb-4">
              {error || "Submission not found."}
            </p>
            <div className="space-y-2">
              <Button onClick={() => navigate("/")} className="gap-2">
                <Home className="h-4 w-4" />
                Go Home
              </Button>
              <div>
                <Button 
                  onClick={() => window.location.reload()} 
                  variant="ghost" 
                  className="gap-2 mt-2"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Now that we've confirmed submission exists, calculate finalRevenueDisplay
  const finalRevenueDisplay = isV2
    ? calculationServiceV2.formatCurrency((submission as ProposalSubmissionV2).totalRevenue || 0)
    : calculationServiceV2.formatCurrency(
        Number((submission as ProposalSubmission).finalRevenue || (submission as ProposalSubmission).expectedRevenue || 0)
      );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10 py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Success Card */}
          <Card className="shadow-2xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white py-8 text-center">
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center animate-scale-in">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </div>
              </div>
              <CardTitle className="text-4xl font-bold">
                Proposal Submitted Successfully!
              </CardTitle>
              <p className="text-white/90 mt-3 text-base">
                Your proposal has been received and saved. You can download it as PDF below.
              </p>
            </CardHeader>

            <CardContent className="p-8 space-y-6 bg-gradient-to-b from-background to-secondary/5">
              {/* Quick Summary */}
              <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-xl p-6 space-y-4 border border-primary/10">
                <h3 className="font-bold text-xl text-primary">Quick Summary</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground">Customer:</span>
                    <span className="font-semibold">{submission.customerName}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground">Prepared By:</span>
                    <span className="font-semibold">{submission.preparedBy}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground">Total Vehicles:</span>
                    <span className="font-semibold">{getTotalVehicles()}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground">Requirement:</span>
                    <span className="font-semibold">{requirementDisplay}</span>
                  </div>
                  <div className="col-span-full flex justify-between items-center p-4 bg-primary/10 rounded-lg border-2 border-primary/20">
                    <span className="text-muted-foreground font-semibold">Final Revenue:</span>
                    <span className="font-bold text-primary text-2xl">{finalRevenueDisplay}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <Button
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                  className="flex-1 gap-2 bg-gradient-to-r from-primary to-primary/80 hover:opacity-90 text-lg py-6"
                  size="lg"
                >
                  <Download className="h-5 w-5" />
                  {isGeneratingPDF ? "Generating PDF..." : "Download as PDF"}
                </Button>
                <Button
                  onClick={async () => {
                    if (isNavigating) return;
                    setIsNavigating(true);
                    try {
                      await handleNavigation("/");
                    } catch (error) {
                      console.error('Navigation error:', error);
                      toast({
                        title: "Navigation Error",
                        description: "Failed to navigate to home page. Please try again.",
                        variant: "destructive",
                      });
                    } finally {
                      if (isMounted.current) {
                        setIsNavigating(false);
                      }
                    }
                  }}
                  disabled={isNavigating}
                  variant="ghost"
                  className="rounded-full w-12 h-12 p-0 hover:bg-primary/10 transition-colors"
                  title="Go to Home"
                  size="icon"
                >
                  <Home className="h-6 w-6 text-primary" />
                  {isNavigating && (
                    <div className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-full">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </Button>
              </div>

            </CardContent>
          </Card>

          {/* PDF Preview (Visible during generation) */}
          <div className={isGeneratingPDF ? "fixed top-0 left-0 right-0 bottom-0 bg-white z-50 overflow-auto" : "hidden"}>
            <div ref={contentRef} className="bg-white p-4 w-[210mm] mx-auto my-8 shadow-lg" style={{ fontSize: '9px' }}>
              {/* Compact Header */}
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-3 -mx-4 -mt-4 mb-4">
                <div className="text-center">
                  <h1 className="text-xl font-bold mb-1">Proposal Submission</h1>
                  <p className="text-white/90 text-xs">
                    Generated on {new Date(submission.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {isV2 ? (
                // V2 layout with enhanced styling
                (() => {
                  const s = submission as ProposalSubmissionV2;
                  return (
                    <div className="space-y-3">
                      {/* Basic Information Card - Compact */}
                      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg p-2 border border-primary/10">
                        <h3 className="font-bold text-xs text-primary border-b border-primary/20 pb-1 mb-2">Basic Information</h3>
                        <div className="grid grid-cols-3 gap-2 text-[9px]">
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Prepared By:</strong> {s.preparedBy}</div>
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Email:</strong> {s.email}</div>
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Customer:</strong> {s.customerName}</div>
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Segment:</strong> {s.customerSegment}</div>
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Type:</strong> {s.requirementTypes?.join(", ")}</div>
                          <div className="bg-white/60 p-1 rounded"><strong className="text-primary/80">Date:</strong> {new Date(s.submittedAt).toLocaleDateString()}</div>
                        </div>
                      </div>

                      {/* Sites Section - Compact */}
                      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg p-2 border border-primary/10">
                        <h3 className="font-bold text-xs text-primary border-b border-primary/20 pb-1 mb-2">Sites & Services</h3>
                        <div className="space-y-2">
                          {s.sites.map((site, i) => (
                            <div key={site.id} className="bg-white/80 p-2 rounded border border-primary/10">
                              <div className="flex justify-between items-center mb-1">
                                <h4 className="font-bold text-[10px] text-primary">{site.siteName || `Site ${i + 1}`}</h4>
                                <div className="text-sm font-semibold text-green-600">{calculationServiceV2.formatCurrency(site.monthlyRevenue)}</div>
                              </div>
                              
                              <div className="space-y-1">
                                {/* Vehicle Details with Calculations */}
                                <table className="w-full text-[8px] border-collapse">
                                  <thead className="bg-primary/5">
                                    <tr>
                                      <th className="text-left p-1">Vehicle Type</th>
                                      <th className="text-center">Within City</th>
                                      <th className="text-center">Rate</th>
                                      <th className="text-center">Beyond City</th>
                                      <th className="text-center">Rate</th>
                                      <th className="text-right">Subtotal</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td>ALS</td>
                                      <td className="text-center">{site.vehiclesWithin?.als || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(15000)}</td>
                                      <td className="text-center">{site.vehiclesBeyond?.als || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(18000)}</td>
                                      <td className="text-right">
                                        {calculationServiceV2.formatCurrency(
                                          (site.vehiclesWithin?.als || 0) * 15000 +
                                          (site.vehiclesBeyond?.als || 0) * 18000
                                        )}
                                      </td>
                                    </tr>
                                    <tr>
                                      <td>BLS</td>
                                      <td className="text-center">{site.vehiclesWithin?.bls || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(12000)}</td>
                                      <td className="text-center">{site.vehiclesBeyond?.bls || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(15000)}</td>
                                      <td className="text-right">
                                        {calculationServiceV2.formatCurrency(
                                          (site.vehiclesWithin?.bls || 0) * 12000 +
                                          (site.vehiclesBeyond?.bls || 0) * 15000
                                        )}
                                      </td>
                                    </tr>
                                    <tr>
                                      <td>PT</td>
                                      <td className="text-center">{site.vehiclesWithin?.pt || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(8000)}</td>
                                      <td className="text-center">{site.vehiclesBeyond?.pt || 0}</td>
                                      <td className="text-center">{calculationServiceV2.formatCurrency(10000)}</td>
                                      <td className="text-right">
                                        {calculationServiceV2.formatCurrency(
                                          (site.vehiclesWithin?.pt || 0) * 8000 +
                                          (site.vehiclesBeyond?.pt || 0) * 10000
                                        )}
                                      </td>
                                    </tr>
                                  </tbody>
                                  <tfoot className="bg-primary/5 font-semibold">
                                    <tr>
                                      <td colSpan={5}>Total Vehicles Revenue</td>
                                      <td className="text-right">{calculationServiceV2.formatCurrency(
                                        (site.vehiclesWithin?.als || 0) * 15000 +
                                        (site.vehiclesBeyond?.als || 0) * 18000 +
                                        (site.vehiclesWithin?.bls || 0) * 12000 +
                                        (site.vehiclesBeyond?.bls || 0) * 15000 +
                                        (site.vehiclesWithin?.pt || 0) * 8000 +
                                        (site.vehiclesBeyond?.pt || 0) * 10000
                                      )}</td>
                                    </tr>
                                  </tfoot>
                                </table>

                                {/* Staff & Additional Costs */}
                                <div className="grid grid-cols-2 gap-1">
                                  <table className="w-full text-[8px] border-collapse">
                                    <thead className="bg-primary/5">
                                      <tr>
                                        <th className="text-left p-1" colSpan={2}>Staffing Details</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <tr>
                                        <td>Drivers ({site.driverExperience} exp)</td>
                                        <td className="text-right">
                                          {site.driversIncluded ? 
                                            `${site.driverCount} × ${calculationServiceV2.formatCurrency(25000)} = ${
                                              calculationServiceV2.formatCurrency(site.driverCount * 25000)
                                            }` : 'Not Included'}
                                        </td>
                                      </tr>
                                      <tr>
                                        <td>Paramedics ({site.paramedicExperience} exp)</td>
                                        <td className="text-right">
                                          {site.paramedicsIncluded ? 
                                            `${site.paramedicCount} × ${calculationServiceV2.formatCurrency(35000)} = ${
                                              calculationServiceV2.formatCurrency(site.paramedicCount * 35000)
                                            }` : 'Not Included'}
                                        </td>
                                      </tr>
                                    </tbody>
                                  </table>

                                  <table className="w-full text-[8px] border-collapse">
                                    <thead className="bg-primary/5">
                                      <tr>
                                        <th className="text-left p-1" colSpan={2}>Additional Details</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <tr>
                                        <td>Billing Pattern</td>
                                        <td className="text-right">{site.billingPattern}</td>
                                      </tr>
                                      <tr>
                                        <td>Expected Usage</td>
                                        <td className="text-right">{site.expectedUsageKm ? `${site.expectedUsageKm}KM/month` : 'N/A'}</td>
                                      </tr>
                                      <tr>
                                        <td>Expected Trips</td>
                                        <td className="text-right">{site.expectedTripsPerMonth || 'N/A'}/month</td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </div>

                                {/* Inclusions */}
                                <table className="w-full text-[8px] border-collapse">
                                  <thead className="bg-primary/5">
                                    <tr>
                                      <th className="text-left p-1">Inclusions & Costs</th>
                                      <th className="text-right">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td>Diesel</td>
                                      <td className="text-right">{site.dieselIncluded ? '✓ Included' : '✗ Not Included'}</td>
                                    </tr>
                                    <tr>
                                      <td>Maintenance</td>
                                      <td className="text-right">{site.maintenanceIncluded ? '✓ Included' : '✗ Not Included'}</td>
                                    </tr>
                                    {site.otherInclusions && (
                                      <tr>
                                        <td colSpan={2}>{site.otherInclusions}</td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Financial Summary Card - Detailed */}
                      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg p-2 border border-primary/10">
                        <h3 className="font-bold text-xs text-primary border-b border-primary/20 pb-1 mb-2">Financial Summary</h3>
                        <div className="space-y-2">
                          {/* Site-wise Revenue Breakdown */}
                          <table className="w-full text-[8px] border-collapse">
                            <thead className="bg-primary/5">
                              <tr>
                                <th className="text-left p-1">Site</th>
                                <th className="text-right">Vehicles</th>
                                <th className="text-right">Staff</th>
                                <th className="text-right">Inclusions</th>
                                <th className="text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {s.sites.map((site, i) => (
                                <tr key={site.id}>
                                  <td className="p-1">{site.siteName || `Site ${i + 1}`}</td>
                                  <td className="text-right">{calculationServiceV2.formatCurrency(
                                    (site.vehiclesWithin?.als || 0) * 15000 +
                                    (site.vehiclesBeyond?.als || 0) * 18000 +
                                    (site.vehiclesWithin?.bls || 0) * 12000 +
                                    (site.vehiclesBeyond?.bls || 0) * 15000 +
                                    (site.vehiclesWithin?.pt || 0) * 8000 +
                                    (site.vehiclesBeyond?.pt || 0) * 10000
                                  )}</td>
                                  <td className="text-right">{calculationServiceV2.formatCurrency(
                                    (site.driversIncluded ? site.driverCount * 25000 : 0) +
                                    (site.paramedicsIncluded ? site.paramedicCount * 35000 : 0)
                                  )}</td>
                                  <td className="text-right">
                                    <div className="text-[7px]">
                                      {[
                                        site.dieselIncluded && 'Diesel',
                                        site.maintenanceIncluded && 'Maint.',
                                        site.otherInclusions && 'Other'
                                      ].filter(Boolean).join(', ')}
                                    </div>
                                  </td>
                                  <td className="text-right font-semibold">{calculationServiceV2.formatCurrency(site.monthlyRevenue)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>

                          {/* Final Calculations */}
                          <table className="w-full text-[8px] border-collapse">
                            <tbody className="bg-primary/10">
                              <tr>
                                <td className="p-1">Monthly Revenue (Before Discount)</td>
                                <td className="text-right p-1 font-semibold">{calculationServiceV2.formatCurrency(s.totalRevenue)}</td>
                              </tr>
                              <tr>
                                <td className="p-1">
                                  Monthly Discount ({s.discountPercent}%)<br/>
                                  <span className="text-[7px]">
                                    {calculationServiceV2.formatCurrency(s.totalRevenue)} × {s.discountPercent}%
                                  </span>
                                </td>
                                <td className="text-right p-1 font-semibold text-red-500">
                                  -{calculationServiceV2.formatCurrency(s.discountAmount)}
                                </td>
                              </tr>
                              <tr className="border-t border-primary/20">
                                <td className="p-1 font-bold">Final Monthly Revenue</td>
                                <td className="text-right p-1 font-bold text-green-600">
                                  {calculationServiceV2.formatCurrency(s.finalRevenue)}
                                </td>
                              </tr>
                              {/** For V2, contract duration is per-site. Calculate total contract value if any site has a duration */}
                              {s.sites.some(site => site.contractDuration) && (
                                ((): JSX.Element => {
                                  const totalContractValue = s.sites.reduce((acc, site) => {
                                    const months = site.contractDuration ? parseInt(site.contractDuration as any) || 0 : 0;
                                    return acc + (months * (site.monthlyRevenue || 0));
                                  }, 0);

                                  return (
                                    <>
                                      <tr>
                                        <td colSpan={2} className="p-1 border-t border-primary/20">
                                          <div className="font-semibold">Total Contract Value (all sites):</div>
                                        </td>
                                      </tr>
                                      <tr>
                                        <td className="p-1">
                                          Total Contract Value<br/>
                                          <span className="text-[7px]">
                                            Sum of site monthly revenue × site contract duration (months)
                                          </span>
                                        </td>
                                        <td className="text-right p-1 font-bold text-green-600">
                                          {calculationServiceV2.formatCurrency(totalContractValue)}
                                        </td>
                                      </tr>
                                    </>
                                  );
                                })()
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Terms & Additional Info */}
                      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-xl p-4 border border-primary/10">
                        <h3 className="font-bold text-base text-primary border-b border-primary/20 pb-2 mb-3">Terms & Additional Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white/80 p-3 rounded">
                            <h5 className="font-semibold text-primary/80 mb-2">Payment Terms</h5>
                            <p className="text-sm">{s.termsOfPayment || 'Not specified'}</p>
                          </div>
                          <div className="bg-white/80 p-3 rounded">
                            <h5 className="font-semibold text-primary/80 mb-2">Risk Factors</h5>
                            <p className="text-sm">{s.riskFactors || 'Not specified'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Timestamp Footer */}
                      <div className="mt-4 pt-3 border-t border-primary/20 text-center">
                        <p className="text-[8px] text-gray-500">
                          Generated on {new Date().toLocaleString('en-IN', { 
                            timeZone: 'Asia/Kolkata',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: true
                          })} IST
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                // Legacy layout (unchanged)
                <div className="grid grid-cols-2 gap-4">
                  {/* Left Column */}
                  <div className="space-y-3">
                    {/* Basic Information */}
                    <div>
                      <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Basic Information</h3>
                      <div className="space-y-1 text-xs">
                        <div><strong>Prepared By:</strong> {(submission as ProposalSubmission).preparedBy}</div>
                        <div><strong>Email:</strong> {(submission as ProposalSubmission).email}</div>
                        <div><strong>Customer:</strong> {(submission as ProposalSubmission).customerName}</div>
                        <div><strong>Segment:</strong> {(submission as ProposalSubmission).customerSegment}</div>
                        <div><strong>Type:</strong> {(submission as ProposalSubmission).requirementType}</div>
                      </div>
                    </div>

                    {/* Locations */}
                    <div>
                      <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Locations</h3>
                      <div className="space-y-1 text-xs">
                        {(submission as ProposalSubmission).locations.map((location, index) => (
                          <div key={index}>
                            <strong>{location.state}:</strong> {location.cities.slice(0, 3).join(", ") || "All cities"}
                            {location.cities.length > 3 && ` +${location.cities.length - 3} more`}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Vehicles */}
                    <div>
                      <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Vehicles</h3>
                      <div className="text-xs space-y-1">
                        <div><strong>Condition:</strong> {(submission as ProposalSubmission).vehicleCondition}</div>
                        <div><strong>Total:</strong> {getTotalVehicles()}</div>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div>
                            <p className="font-semibold">Within City:</p>
                            <div>ALS: {(submission as ProposalSubmission).vehiclesWithin.als}, BLS: {(submission as ProposalSubmission).vehiclesWithin.bls}, PT: {(submission as ProposalSubmission).vehiclesWithin.pt}</div>
                          </div>
                          <div>
                            <p className="font-semibold">Beyond City:</p>
                            <div>ALS: {(submission as ProposalSubmission).vehiclesBeyond.als}, BLS: {(submission as ProposalSubmission).vehiclesBeyond.bls}, PT: {(submission as ProposalSubmission).vehiclesBeyond.pt}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Staffing */}
                    <div>
                      <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Staffing</h3>
                      <div className="text-xs space-y-1">
                        <div><strong>Drivers:</strong> {(submission as ProposalSubmission).driversIncluded ? `Yes (${(submission as ProposalSubmission).driverCount}, ${(submission as ProposalSubmission).driverExperience} yrs exp)` : "No"}</div>
                        <div><strong>Paramedics:</strong> {(submission as ProposalSubmission).paramedicsIncluded ? `Yes (${(submission as ProposalSubmission).paramedicCount}, ${(submission as ProposalSubmission).paramedicExperience} yrs exp)` : "No"}</div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-3">
                    {/* Financials */}
                    <div>
                      <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Financial Details</h3>
                      <div className="text-xs space-y-1">
                        <div><strong>Start:</strong> {(submission as ProposalSubmission).indicativeStartMonth || "N/A"}</div>
                        <div><strong>Billing:</strong> {(submission as ProposalSubmission).billingPattern}</div>
                        <div><strong>Usage:</strong> {(submission as ProposalSubmission).expectedUsage} KM/month</div>
                        <div><strong>Duration:</strong> {(submission as ProposalSubmission).contractDuration ? `${(submission as ProposalSubmission).contractDuration} months` : "N/A"}</div>
                        <div className="bg-gray-100 p-2 rounded mt-2 space-y-1">
                          <div className="flex justify-between">
                            <span><strong>Expected Revenue:</strong></span>
                            <span className="font-bold">{(submission as ProposalSubmission).expectedRevenue}</span>
                          </div>
                          <div className="flex justify-between">
                            <span><strong>Discount:</strong></span>
                            <span>{(submission as ProposalSubmission).discount}%</span>
                          </div>
                          <div className="flex justify-between pt-1 border-t border-gray-400">
                            <span><strong>Final Revenue:</strong></span>
                            <span className="font-bold text-base">{(submission as ProposalSubmission).finalRevenue}</span>
                          </div>
                        </div>
                        {(submission as ProposalSubmission).specialRequirements && (
                          <div className="mt-2">
                            <strong>Special Requirements:</strong>
                            <p className="text-gray-600 text-xs">{(submission as ProposalSubmission).specialRequirements.substring(0, 150)}{(submission as ProposalSubmission).specialRequirements.length > 150 ? '...' : ''}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Terms */}
                    {((submission as ProposalSubmission).termsOfPayment || (submission as ProposalSubmission).riskFactors) && (
                      <div>
                        <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Terms & Conditions</h3>
                        <div className="text-xs space-y-1">
                          {(submission as ProposalSubmission).termsOfPayment && (
                            <div>
                              <strong>Payment Terms:</strong>
                              <p className="text-gray-600">{(submission as ProposalSubmission).termsOfPayment.substring(0, 150)}{(submission as ProposalSubmission).termsOfPayment.length > 150 ? '...' : ''}</p>
                            </div>
                          )}
                          {(submission as ProposalSubmission).riskFactors && (
                            <div>
                              <strong>Risk Factors:</strong>
                              <p className="text-gray-600">{(submission as ProposalSubmission).riskFactors.substring(0, 150)}{(submission as ProposalSubmission).riskFactors.length > 150 ? '...' : ''}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Timestamp Footer for Legacy Layout */}
              {!isV2 && (
                <div className="mt-4 pt-3 border-t border-gray-300 text-center">
                  <p className="text-[8px] text-gray-500">
                    Generated on {new Date().toLocaleString('en-IN', { 
                      timeZone: 'Asia/Kolkata',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: true
                    })} IST
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Confirmation;
