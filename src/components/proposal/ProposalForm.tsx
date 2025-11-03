import React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { EditableProposalData } from "@/types/proposalV2";
import { FormProvider, useFormContext } from "@/contexts/FormContext";
import BasicInformation from "./BasicInformation";
import SiteSection from "./SiteSection";
import EventConfiguration from "./EventConfiguration";

interface ProposalFormProps {
  initialData: EditableProposalData;
  onSave: (updatedData: Partial<EditableProposalData>) => Promise<void>;
  saving?: boolean;
}

export default function ProposalForm({ initialData, onSave, saving }: ProposalFormProps) {
  return (
    <FormProvider initialData={initialData} onSave={onSave}>
      <ProposalFormContent saving={saving} onSave={onSave} />
    </FormProvider>
  );
}

function ProposalFormContent({ saving, onSave }: { saving?: boolean; onSave: (data: Partial<EditableProposalData>) => Promise<void> }) {
  const { formData, updateFormData } = useFormContext();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Call onSave with current form data when user explicitly clicks "Save"
    await onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <BasicInformation />

      {formData.requirementTypes.includes("Event") && (
            <EventConfiguration
              eventDetails={formData.eventDetails}
              onUpdate={(updates) => updateFormData({ eventDetails: { ...formData.eventDetails!, ...updates } })}
              eventConfig={undefined}
              errors={undefined}
            />
      )}

      {formData.sites.map((site, idx) => (
        <SiteSection
          key={site.id}
          site={site}
          siteIndex={idx}
          totalSites={formData.sites.length}
          onUpdate={(siteIndex, updates) => {
            const newSites = formData.sites.map((s, i) => (i === siteIndex ? { ...s, ...updates } : s));
            updateFormData({ sites: newSites });
          }}
          onRemove={(siteIndex) => {
            const newSites = formData.sites.filter((_, i) => i !== siteIndex);
            updateFormData({ sites: newSites });
          }}
          adminCosts={null}
          inclusionCosts={null}
          errors={null}
        />
      ))}
    </form>
  );
}