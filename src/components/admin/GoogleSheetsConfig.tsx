import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ExternalLink } from "lucide-react";

interface GoogleSheetsConfigProps {
  googleSheetUrl: string;
  onUpdate: (url: string) => void;
}

const GoogleSheetsConfig = ({
  googleSheetUrl,
  onUpdate,
}: GoogleSheetsConfigProps) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold">Google Sheets Integration</h3>

      <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
        <p className="text-sm text-muted-foreground">
          Configure Google Sheets integration to automatically save form submissions.
        </p>

        <div className="space-y-2">
          <Label htmlFor="googleSheetUrl">
            Google Apps Script URL or Sheet API Endpoint
          </Label>
          <Input
            id="googleSheetUrl"
            type="url"
            placeholder="https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"
            value={googleSheetUrl}
            onChange={(e) => onUpdate(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Enter the Google Apps Script URL or API endpoint where form data should be sent
          </p>
        </div>

        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            Setup Instructions
          </h4>
          <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
            <li>Create a Google Sheet for storing proposals</li>
            <li>Go to Extensions → Apps Script</li>
            <li>Create a doPost function to handle form submissions</li>
            <li>Deploy as a web app and set access to "Anyone"</li>
            <li>Copy the deployment URL and paste it above</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default GoogleSheetsConfig;
