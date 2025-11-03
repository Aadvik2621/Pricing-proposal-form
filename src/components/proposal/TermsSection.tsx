import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProposalFormData } from "@/types/proposal";

interface TermsSectionProps {
  formData: ProposalFormData;
  updateFormData: (updates: Partial<ProposalFormData>) => void;
}

const TermsSection = ({ formData, updateFormData }: TermsSectionProps) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Terms</h2>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="termsOfPayment">Terms of Payment</Label>
          <Textarea
            id="termsOfPayment"
            value={formData.termsOfPayment}
            onChange={(e) => updateFormData({ termsOfPayment: e.target.value })}
            rows={4}
            placeholder="Enter payment terms and conditions"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="riskFactors">Risk Factors</Label>
          <Textarea
            id="riskFactors"
            value={formData.riskFactors}
            onChange={(e) => updateFormData({ riskFactors: e.target.value })}
            rows={4}
            placeholder="Identify potential risk factors"
          />
        </div>
      </div>
    </div>
  );
};

export default TermsSection;
