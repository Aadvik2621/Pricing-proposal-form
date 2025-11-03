import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Clock, User, Send, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { reviewService, ReviewStatus } from "@/services/reviewService";
import { AdminComment } from "@/services/dataStorageService";
import { calculationServiceV2 } from "@/services/calculationServiceV2";

interface ProposalReviewDialogProps {
  proposal: ProposalSubmissionV2 | null;
  open: boolean;
  onClose: () => void;
  adminId: string;
  adminName: string;
  isAdmin: boolean;
  onUpdate?: () => void;
}

export const ProposalReviewDialog = ({
  proposal,
  open,
  onClose,
  adminId,
  adminName,
  isAdmin,
  onUpdate,
}: ProposalReviewDialogProps) => {
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<ReviewStatus>("pending");
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (proposal && open) {
      setIsLoading(true);
      
      // Use setTimeout to prevent blocking the main thread
      const loadTimeout = setTimeout(() => {
        try {
          // Load existing comments
          const existingComments = reviewService.getProposalComments(proposal.id);
          setComments(existingComments);

          // Load current status
          const currentStatus = reviewService.getProposalStatus(proposal.id);
          if (currentStatus) {
            setStatus(currentStatus.status);
          } else {
            setStatus("pending");
          }
        } catch (error) {
          console.error("Error loading review data:", error);
          toast({
            title: "Error",
            description: "Failed to load review data. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      }, 100);

      return () => clearTimeout(loadTimeout);
    } else if (!open) {
      // Reset state when dialog closes
      setComments([]);
      setComment("");
      setStatus("pending");
      setIsLoading(false);
    }
  }, [proposal, open]);

  const handleSubmit = async () => {
    if (!proposal) return;

    if (!comment.trim() && !status) {
      toast({
        title: "Nothing to Submit",
        description: "Please add a comment or select a status.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewService.reviewProposal({
        proposalId: proposal.id,
        status,
        comment: comment.trim() || undefined,
        adminId,
        adminName,
      });

      toast({
        title: "Review Submitted",
        description: "Your review has been saved and the user has been notified.",
      });

      // Reload comments
      const updatedComments = reviewService.getProposalComments(proposal.id);
      setComments(updatedComments);
      setComment("");

      // Trigger refresh in parent component
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusLabels: Record<ReviewStatus, { label: string; color: string }> = {
    pending: { label: "Pending Review", color: "bg-yellow-100 text-yellow-800" },
    approved: { label: "Approved", color: "bg-green-100 text-green-800" },
    rejected: { label: "Rejected", color: "bg-red-100 text-red-800" },
    "on-hold": { label: "On Hold", color: "bg-orange-100 text-orange-800" },
    "in-progress": { label: "In Progress", color: "bg-blue-100 text-blue-800" },
  };

  if (!proposal) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isAdmin ? "Review Proposal" : "View Proposal"}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-lg">Loading proposal details...</span>
          </div>
        ) : (
          <ScrollArea className="h-[calc(90vh-120px)] pr-4">
            <div className="space-y-6">
            {/* Proposal Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Proposal Details</span>
                  <Badge className={statusLabels[status]?.color || ""}>
                    {statusLabels[status]?.label || status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Customer Name</label>
                    <p className="text-base font-medium">{proposal.customerName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Prepared By</label>
                    <p className="text-base">{proposal.preparedBy}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-base">{proposal.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Customer Segment</label>
                    <p className="text-base">{proposal.customerSegment}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Final Revenue</label>
                    <p className="text-lg font-bold text-primary">
                      {calculationServiceV2.formatCurrency(proposal.finalRevenue)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Submitted At</label>
                    <p className="text-base">
                      {proposal.submittedAt ? new Date(proposal.submittedAt).toLocaleString() : "N/A"}
                    </p>
                  </div>
                </div>

                {/* Sites Information */}
                {proposal.sites && proposal.sites.length > 0 && (
                  <div className="mt-4">
                    <label className="text-sm font-medium text-muted-foreground">Sites</label>
                    <div className="mt-2 space-y-2">
                      {proposal.sites.map((site, index) => (
                        <div key={index} className="p-3 bg-muted rounded-md">
                          <p className="font-medium">{site.siteName || `Site ${index + 1}`}</p>
                          <p className="text-sm text-muted-foreground">
                            Monthly Revenue: {calculationServiceV2.formatCurrency(site.monthlyRevenue || 0)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Admin Comments ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {comments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No comments yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.map((c) => (
                      <div key={c.id} className="p-4 bg-muted rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="font-medium">{c.adminName}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(c.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Admin Controls - Only for Admins */}
            {isAdmin && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Review Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Status</label>
                    <Select value={status} onValueChange={(value) => setStatus(value as ReviewStatus)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending Review</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="on-hold">On Hold</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Add Comment</label>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Enter your feedback or comments here..."
                      rows={4}
                      className="resize-none"
                    />
                  </div>

                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting || (!comment.trim() && !status)}
                    className="w-full gap-2"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmitting ? "Submitting..." : "Submit Review"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};
