import React, { useState, useCallback, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, History, MessageSquare, Loader2, Edit } from "lucide-react";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { Comment, FormHistory } from "@/types/comments";
import ProposalForm from "@/components/proposal/ProposalForm";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface ProposalViewDialogProps {
  submission: ProposalSubmissionV2 | null;
  open: boolean;
  onClose: () => void;
  onSave?: (updatedSubmission: ProposalSubmissionV2) => Promise<void>;
  onComment?: (comment: Omit<Comment, "id" | "createdAt">) => Promise<void>;
  onStatusChange?: (status: ProposalSubmissionV2["status"]) => Promise<void>;
}

export function ProposalViewDialog({
  submission,
  open,
  onClose,
  onSave,
  onComment,
  onStatusChange,
}: ProposalViewDialogProps) {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("view");
  const [newComment, setNewComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab("view");
      setNewComment("");
      setError(null);
      setIsLoading(false);
      setIsSaving(false);
    }
  }, [open]);

  const handleSave = useCallback(async (updatedData: Partial<ProposalSubmissionV2>) => {
    if (!onSave || !submission) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      await onSave({
        ...submission,
        ...updatedData,
        lastModified: new Date().toISOString(),
        version: (submission.version || 0) + 1,
        status: "revised",
      });
      
      toast({
        title: "Changes saved",
        description: "Your proposal has been updated successfully.",
      });
      
      setActiveTab("view");
    } catch (error) {
      console.error('Error saving changes:', error);
      setError(error instanceof Error ? error.message : 'Failed to save changes');
      toast({
        title: "Error",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [onSave, submission]);

  const handleComment = useCallback(async () => {
    if (!onComment || !newComment.trim() || !submission || !user) return;
    
    try {
      await onComment({
        proposalId: submission.id,
        adminId: user.id,
        adminName: user.name,
        adminEmail: user.email,
        content: newComment.trim(),
      });
      
      setNewComment("");
      toast({
        title: "Comment added",
        description: "Your comment has been added successfully.",
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      toast({
        title: "Error",
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      });
    }
  }, [onComment, newComment, submission, user]);

  if (!submission) return null;

  const getStatusBadgeColor = (status: ProposalSubmissionV2["status"]) => {
    const colors = {
      submitted: "bg-blue-100 text-blue-800",
      reviewed: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      revised: "bg-purple-100 text-purple-800",
      "in-progress": "bg-orange-100 text-orange-800",
      "on-hold": "bg-gray-100 text-gray-800",
    };
    return colors[status] || colors.submitted;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh]" aria-describedby="proposal-dialog-description">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Proposal Details</DialogTitle>
            <div className="flex items-center gap-2">
              {!isLoading && !error && (
                <>
                  <Badge className={getStatusBadgeColor(submission.status)}>
                    {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                  </Badge>
                  {!isAdmin && submission.status !== "approved" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("edit")}
                      className="gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                  )}
                </>
              )}
              <Button onClick={onClose} variant="ghost" size="icon">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Hidden description for accessibility */}
        <p id="proposal-dialog-description" className="sr-only">
          View and edit proposal details, comments, and history
        </p>

        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading proposal details...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="text-red-500 mb-4">
              <X className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Error Loading Proposal</h3>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="view">View Details</TabsTrigger>
              {!isAdmin && submission.status !== "approved" && (
                <TabsTrigger value="edit">Edit Proposal</TabsTrigger>
              )}
              <TabsTrigger value="history">
                <History className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
              <TabsTrigger value="comments">
                <MessageSquare className="w-4 h-4 mr-2" />
                Comments
              </TabsTrigger>
            </TabsList>

            <TabsContent value="view" className="mt-4">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-6 p-6">
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Prepared By</p>
                        <p className="font-medium">{submission.preparedBy}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Customer</p>
                        <p className="font-medium">{submission.customerName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{submission.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Segment</p>
                        <p className="font-medium">{submission.customerSegment}</p>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Sites ({submission.sites.length})</h3>
                    <div className="space-y-4">
                      {submission.sites.map((site, index) => (
                        <div key={site.id} className="p-4 border rounded-lg">
                          <h4 className="font-medium mb-2">Site {index + 1}</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Location</p>
                              <p>{site.state}, {site.city}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Monthly Revenue</p>
                              <p className="font-medium">₹{site.monthlyRevenue.toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Financial Summary</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Revenue</span>
                        <span className="font-medium">₹{submission.totalRevenue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Discount ({submission.discountPercent}%)</span>
                        <span className="font-medium text-red-600">-₹{submission.discountAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-lg font-semibold">
                        <span>Final Revenue</span>
                        <span>₹{submission.finalRevenue.toLocaleString()}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="edit" className="mt-4">
              <ScrollArea className="h-[60vh]">
                <div className="p-6">
                  {isSaving ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Saving changes...</p>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      <div className="text-red-500 mb-4">
                        <X className="h-12 w-12" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Error Saving Changes</h3>
                      <p className="text-sm text-muted-foreground mb-4">{error}</p>
                      <Button onClick={() => setError(null)} variant="outline">
                        Try Again
                      </Button>
                    </div>
                  ) : (
                    <ProposalForm
                      initialData={submission}
                      onSave={handleSave}
                      saving={isSaving}
                    />
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4 p-6">
                  {submission.history.length === 0 ? (
                    <p className="text-center text-muted-foreground">No changes recorded yet.</p>
                  ) : (
                    submission.history.map((entry) => (
                      <Card key={entry.id} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">
                            {entry.status === "revised" ? "Revision" : "Original Submission"}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {entry.changes.map((change, i) => (
                            <div key={i} className="text-sm">
                              <span className="font-medium">{change.fieldName}:</span>
                              <span className="text-red-600 line-through mx-2">{change.oldValue}</span>
                              <span className="text-green-600">→ {change.newValue}</span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="comments" className="mt-4">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4 p-6">
                  {submission.comments.map((comment) => (
                    <Card key={comment.id} className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{comment.adminName}</p>
                          <p className="text-sm text-muted-foreground">{comment.adminEmail}</p>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm mt-2">{comment.content}</p>
                    </Card>
                  ))}

                  {isAdmin && (
                    <div className="flex gap-2 mt-4">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="flex-1"
                      />
                      <Button onClick={handleComment} disabled={!newComment.trim()}>
                        Add Comment
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}