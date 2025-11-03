import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Plus, LogOut, Settings, Bell, History, X, Eye, Edit2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { submissionServiceV2 } from "@/services/submissionServiceV2";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { useNotifications, NotificationToast } from "@/hooks/use-notifications";
import { ProposalReviewDialog } from "@/components/proposal/ProposalReviewDialog";
import { reviewService } from "@/services/reviewService";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [submissions, setSubmissions] = useState<ProposalSubmissionV2[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<ProposalSubmissionV2 | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [loadedNotificationIds, setLoadedNotificationIds] = useState<Set<string>>(new Set());
  const { notifications, unreadCount, addNotification, markAsRead, markAllAsRead } = useNotifications(user?.id || "");

  // Load review notifications
  useEffect(() => {
    if (!user) return;
    
    let isSubscribed = true;
    
    const loadReviewNotifications = () => {
      if (!isSubscribed) return;
      
      try {
        const reviewNotifications = reviewService.getUserNotifications(user.id);
        // Add only new notifications that haven't been loaded yet
        reviewNotifications.forEach(notification => {
          if (!notification.isRead && !loadedNotificationIds.has(notification.id)) {
            addNotification({
              type: notification.type as any,
              content: notification.message,
              message: notification.message,
              timestamp: notification.timestamp,
            });
            setLoadedNotificationIds(prev => {
              const newSet = new Set(prev);
              newSet.add(notification.id);
              return newSet;
            });
          }
        });
      } catch (error) {
        console.error("Error loading review notifications:", error);
      }
    };

    // Initial load with slight delay to prevent blocking
    const initialTimeout = setTimeout(() => {
      if (isSubscribed) {
        loadReviewNotifications();
      }
    }, 500);
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      if (isSubscribed) {
        loadReviewNotifications();
      }
    }, 30000);
    
    return () => {
      isSubscribed = false;
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [user]); // Removed addNotification from dependencies to prevent infinite loop

  useEffect(() => {
    let isMounted = true;
    if (!user) return;

    const loadSubmissions = async () => {
      try {
        const data = await (isAdmin
          ? submissionServiceV2.getAllSubmissions()
          : submissionServiceV2.getSubmissionsByEmail(user.email));
        
        if (isMounted) {
          setSubmissions(data || []);
        }
      } catch (error) {
        console.error('Error loading submissions:', error);
        if (isMounted) {
          setSubmissions([]);
        }
      }
    };

    const handleUpdate = (updatedSubmission: ProposalSubmissionV2) => {
      if (!isMounted) return;

      setSubmissions(prev => {
        const index = prev.findIndex(s => s.id === updatedSubmission.id);
        if (index === -1) return prev;
        const newSubmissions = [...prev];
        newSubmissions[index] = updatedSubmission;
        return newSubmissions;
      });

      // Note: Notifications are now handled separately by reviewService
      // Removed notification loop to prevent infinite re-renders
    };

    const unsubscribe = submissionServiceV2.subscribeToUpdates(handleUpdate);

    loadSubmissions();
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [user, isAdmin]); // Removed addNotification from dependencies

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusColor = (status: ProposalSubmissionV2["status"]) => {
    const colors = {
      submitted: "bg-blue-100 text-blue-800",
      reviewed: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      revised: "bg-purple-100 text-purple-800",
      "in-progress": "bg-orange-100 text-orange-800",
      "on-hold": "bg-gray-100 text-gray-800"
    };
    return colors[status] || colors.submitted;
  };

  const handleCommentAdd = async (proposalId: string, content: string) => {
    if (!user) return;
    
    try {
      await submissionServiceV2.addComment(proposalId, {
        proposalId,
        adminId: user.id,
        adminName: user.name,
        adminEmail: user.email,
        content
      });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleStatusChange = async (proposalId: string, newStatus: ProposalSubmissionV2["status"]) => {
    if (!user) return;
    
    try {
      const submission = submissions.find(s => s.id === proposalId);
      await submissionServiceV2.updateStatus(proposalId, newStatus, {
        proposalId,
        adminId: user.id,
        adminName: user.name,
        actionType: "status_change",
        previousStatus: submission?.status
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/10">
      {/* Header */}
      <div className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">Proposal Dashboard</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Notifications */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="relative"
                    onClick={markAllAsRead}
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-medium text-primary-foreground flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {unreadCount > 0 ? `${unreadCount} unread notifications` : 'No new notifications'}
                </TooltipContent>
              </Tooltip>

              {isAdmin && (
                <Button
                  onClick={() => navigate("/admin")}
                  variant="outline"
                  className="gap-2"
                >
                  <Settings className="h-4 w-4" />
                  Admin Panel
                </Button>
              )}
              <Button onClick={handleLogout} variant="outline" className="gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary">{submissions.length}</div>
                <div className="text-sm text-muted-foreground">Total Proposals</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {submissions.filter(s => s.status === "submitted").length}
                </div>
                <div className="text-sm text-muted-foreground">Submitted</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-yellow-600">
                  {submissions.filter(s => s.status === "reviewed").length}
                </div>
                <div className="text-sm text-muted-foreground">Reviewed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-green-600">
                  {submissions.filter(s => s.status === "approved").length}
                </div>
                <div className="text-sm text-muted-foreground">Approved</div>
              </CardContent>
            </Card>
          </div>

          {/* Create New Proposal */}
          <Card className="border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors">
            <CardContent className="p-8">
              <div className="flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Plus className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Create New Proposal</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start a new proposal submission
                  </p>
                  <Button onClick={() => navigate("/proposal")} className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Proposal
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submissions List with Preview Modal */}
          <Card>
            <CardHeader>
              <CardTitle>Your Proposals</CardTitle>
            </CardHeader>
            <CardContent>
              {submissions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No proposals yet. Create your first one!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((submission) => {
                    const hasUnreadNotifications = submission.notifications?.some(n => !n.isRead) || false;
                    
                    return (
                      <div
                        key={submission.id}
                        className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{submission.customerName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {Array.isArray(submission.requirementTypes) ? submission.requirementTypes.join(", ") : submission.requirementTypes} • {submission.sites.length} site(s)
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {hasUnreadNotifications && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Badge variant="secondary" className="bg-primary/10">
                                    <Bell className="h-3 w-3 text-primary" />
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {submission.notifications.filter(n => !n.isRead).length} new updates
                                </TooltipContent>
                              </Tooltip>
                            )}
                            <Badge className={getStatusColor(submission.status)}>
                              {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground flex items-center gap-4">
                            <span>
                              Submitted on {new Date(submission.submittedAt).toLocaleDateString()}
                            </span>
                            {submission.lastModified !== submission.submittedAt && (
                              <span className="flex items-center gap-1 text-xs">
                                <History className="h-3 w-3" />
                                Updated {new Date(submission.lastModified).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-lg font-bold text-primary">
                              {calculationServiceV2.formatCurrency(submission.finalRevenue)}
                            </div>
                            <div className="flex gap-2">
                              {!isAdmin && reviewService.canUserEdit(submission.id) && (
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => {
                                    try {
                                      // Validate submission data before navigating
                                      if (!submission || !submission.id) {
                                        toast({
                                          title: "Error",
                                          description: "Invalid proposal data. Please refresh the page.",
                                          variant: "destructive",
                                        });
                                        return;
                                      }
                                      
                                      // Navigate to edit form with proposal data
                                      navigate("/proposal", { state: { editProposal: submission } });
                                    } catch (error) {
                                      console.error("Error navigating to edit:", error);
                                      toast({
                                        title: "Error",
                                        description: "Failed to open proposal for editing.",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                  className="gap-2"
                                >
                                  <Edit2 className="h-4 w-4" />
                                  Edit
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  try {
                                    if (!submission || !submission.id) {
                                      toast({
                                        title: "Error",
                                        description: "Invalid proposal data. Please refresh the page.",
                                        variant: "destructive",
                                      });
                                      return;
                                    }
                                    
                                    setSelectedSubmission(submission);
                                    setReviewDialogOpen(true);
                                  } catch (error) {
                                    console.error("Error opening proposal:", error);
                                    toast({
                                      title: "Error",
                                      description: "Failed to open proposal details.",
                                      variant: "destructive",
                                    });
                                  }
                                }}
                                className="gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Proposal Review Dialog */}
          <ProposalReviewDialog
            proposal={selectedSubmission}
            open={reviewDialogOpen}
            onClose={() => {
              setReviewDialogOpen(false);
              setSelectedSubmission(null);
            }}
            adminId={user?.id || ""}
            adminName={user?.name || "User"}
            isAdmin={false}
          />

          {/* Notification Toasts */}
          <div className="fixed bottom-4 right-4 z-50">
            <AnimatePresence>
              {notifications.filter(n => !n.isRead).map((notification) => (
                <NotificationToast
                  key={notification.id}
                  notification={notification}
                  onDismiss={() => markAsRead(notification.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
