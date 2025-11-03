import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";
import { ProposalSubmission } from "@/services/submissionService";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";

interface ViewSubmissionDialogProps {
  submission: ProposalSubmission | ProposalSubmissionV2 | null;
  open: boolean;
  onClose: () => void;
}

const ViewSubmissionDialog = ({ submission, open, onClose }: ViewSubmissionDialogProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  if (!submission) return null;

  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;

    try {
      const canvas = await html2canvas(contentRef.current, {
        scale: 1,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF("p", "mm", "a4");
      
      // Use JPEG with compression for smaller file size
      const imgData = canvas.toDataURL("image/jpeg", 0.7);

      // Fit to one page by scaling if needed
      if (imgHeight > pageHeight) {
        const scale = pageHeight / imgHeight;
        pdf.addImage(imgData, "JPEG", 0, 0, imgWidth * scale, pageHeight);
      } else {
        pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);
      }

      pdf.save(`proposal-${submission.customerName}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const getTotalVehicles = () => {
    // V2 uses sites
    if ((submission as ProposalSubmissionV2).sites) {
      const s = submission as ProposalSubmissionV2;
      return s.sites.reduce((sum, site) => {
        const within = (site.vehiclesWithin?.als || 0) + (site.vehiclesWithin?.bls || 0) + (site.vehiclesWithin?.pt || 0);
        const beyond = (site.vehiclesBeyond?.als || 0) + (site.vehiclesBeyond?.bls || 0) + (site.vehiclesBeyond?.pt || 0);
        return sum + within + beyond;
      }, 0);
    }

    const legacy = submission as ProposalSubmission;
    const within = legacy.vehiclesWithin.als + legacy.vehiclesWithin.bls + legacy.vehiclesWithin.pt;
    const beyond = legacy.vehiclesBeyond.als + legacy.vehiclesBeyond.bls + legacy.vehiclesBeyond.pt;
    return within + beyond;
  };

  const isV2 = (submission as ProposalSubmissionV2).sites !== undefined;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Proposal Details</DialogTitle>
            <div className="flex gap-2">
              <Button onClick={handleDownloadPDF} size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
              <Button onClick={onClose} size="sm" variant="ghost">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div ref={contentRef} className="bg-white p-6 max-w-[210mm]" style={{ fontSize: '11px' }}>
          {/* Compact Header */}
          <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
            <h1 className="text-2xl font-bold mb-1">Proposal Submission</h1>
            <p className="text-xs text-gray-600">
              {new Date(submission.submittedAt).toLocaleDateString("en-IN")}
            </p>
          </div>

          {isV2 ? (
            (() => {
              const s = submission as ProposalSubmissionV2;
              return (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Basic Information</h3>
                    <div className="space-y-1 text-xs">
                      <div><strong>Prepared By:</strong> {s.preparedBy}</div>
                      <div><strong>Email:</strong> {s.email}</div>
                      <div><strong>Customer:</strong> {s.customerName}</div>
                      <div><strong>Segment:</strong> {s.customerSegment}</div>
                      <div><strong>Type:</strong> {s.requirementType}</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Sites</h3>
                    <div className="space-y-2 text-xs">
                      {s.sites.map((site, i) => (
                        <div key={site.id} className="p-2 border rounded">
                          <div className="flex justify-between">
                            <div><strong>{site.siteName || `Site ${i + 1}`}</strong></div>
                            <div className="font-semibold">{calculationServiceV2.formatCurrency(site.monthlyRevenue)}</div>
                          </div>
                          <div className="mt-1 text-xs">
                            <div>Within - ALS: {site.vehiclesWithin?.als || 0}, BLS: {site.vehiclesWithin?.bls || 0}, PT: {site.vehiclesWithin?.pt || 0}</div>
                            <div>Beyond - ALS: {site.vehiclesBeyond?.als || 0}, BLS: {site.vehiclesBeyond?.bls || 0}, PT: {site.vehiclesBeyond?.pt || 0}</div>
                            <div>Drivers: {site.driversIncluded ? `${site.driverCount} (${site.driverExperience})` : 'No'}</div>
                            <div>Paramedics: {site.paramedicsIncluded ? `${site.paramedicCount} (${site.paramedicExperience})` : 'No'}</div>
                            <div>Billing: {site.billingPattern}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm border-b border-gray-400 pb-1 mb-2">Financial Summary</h3>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between"><span>Site Total:</span><span className="font-bold">{calculationServiceV2.formatCurrency((submission as ProposalSubmissionV2).totalRevenue)}</span></div>
                      <div className="flex justify-between"><span>Discount:</span><span className="font-bold">{(submission as ProposalSubmissionV2).discountPercent}%</span></div>
                      <div className="flex justify-between pt-1 border-t border-gray-400"><span>Final Revenue:</span><span className="font-bold text-base">{calculationServiceV2.formatCurrency((submission as ProposalSubmissionV2).finalRevenue)}</span></div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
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
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewSubmissionDialog;
