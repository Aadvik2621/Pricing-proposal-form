import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

interface EmailManagementProps {
  allowedEmails: string[];
  onUpdate: (emails: string[]) => void;
}

const EmailManagement = ({ allowedEmails, onUpdate }: EmailManagementProps) => {
  const [newEmail, setNewEmail] = useState("");

  const addEmail = () => {
    const email = newEmail.trim().toLowerCase();
    
    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) return;
    
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address (e.g., name@example.com)");
      return;
    }
    
    if (allowedEmails.includes(email)) {
      alert("This email is already in the list");
      return;
    }
    
    onUpdate([...allowedEmails, email]);
    setNewEmail("");
  };

  const removeEmail = (email: string) => {
    onUpdate(allowedEmails.filter((e) => e !== email));
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold">Email Access Control</h3>

      <div className="p-6 border rounded-lg bg-secondary/20 space-y-4">
        <p className="text-sm text-muted-foreground">
          Add email addresses that are allowed to submit proposals. Leave empty to allow all emails.
        </p>

        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="Enter email address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEmail())}
          />
          <Button type="button" onClick={addEmail} className="gap-2">
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>

        <div className="space-y-2">
          <Label>Allowed Emails ({allowedEmails.length})</Label>
          <div className="flex flex-wrap gap-2">
            {allowedEmails.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No restrictions - all emails allowed
              </p>
            ) : (
              allowedEmails.map((email) => (
                <Badge
                  key={email}
                  variant="secondary"
                  className="gap-2 px-3 py-1"
                >
                  {email}
                  <button
                    type="button"
                    onClick={() => removeEmail(email)}
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailManagement;
