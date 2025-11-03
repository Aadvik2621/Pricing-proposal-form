import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, FileText, Calendar, User, Eye } from "lucide-react";
import { submissionService, ProposalSubmission } from "@/services/submissionService";
import { submissionServiceV2 } from "@/services/submissionServiceV2";
import { ProposalSubmissionV2 } from "@/types/proposalV2";
import { calculationServiceV2 } from "@/services/calculationServiceV2";
import { ProposalReviewDialog } from "@/components/proposal/ProposalReviewDialog";
import { useAuth } from "@/contexts/AuthContext";

const SubmissionsView = () => {
  // submissions may include both legacy and V2 shaped submissions
  const [submissions, setSubmissions] = useState<Array<ProposalSubmission | ProposalSubmissionV2>>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<Array<ProposalSubmission | ProposalSubmissionV2>>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSubmission, setSelectedSubmission] = useState<ProposalSubmissionV2 | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchSubmissions = async () => {
      await loadSubmissions();
    };
    fetchSubmissions();
  }, []);

  useEffect(() => {
    filterSubmissions();
  }, [submissions, searchQuery, statusFilter]);

  const loadSubmissions = async () => {
    try {
      // Get V2 submissions
      const dataV2 = await submissionServiceV2.getAllSubmissions();
      const v2Submissions = Array.isArray(dataV2) ? dataV2 : [];

      // Get legacy submissions with a delay to avoid potential race conditions
      const dataV1 = await Promise.resolve(submissionService.getAllSubmissions());
      const v1Submissions = Array.isArray(dataV1) ? dataV1 : [];

      // Merge V2 and V1 submissions; V2 first so you see newer structure at top
      setSubmissions([
        ...v2Submissions.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
        ...v1Submissions.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      ]);
    } catch (error) {
      console.error('Error loading submissions:', error);
      setSubmissions([]);
    }
  };

  const filterSubmissions = () => {
    let filtered = [...submissions];

    // Search filter (works for both V1 and V2 shapes)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((s) => {
        const customer = (s as any).customerName || "";
        const preparer = (s as any).preparedBy || "";
        const email = (s as any).email || "";
        return (
          customer.toLowerCase().includes(query) ||
          preparer.toLowerCase().includes(query) ||
          email.toLowerCase().includes(query)
        );
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((s) => (s as any).status === statusFilter);
    }

    setFilteredSubmissions(filtered);
  };

  const getStatusColor = (status: string) => {
    const colors = {
      submitted: "bg-blue-100 text-blue-800",
      reviewed: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return colors[status];
  };

  const getStatusCounts = () => {
    const counts = {
      total: submissions.length,
      submitted: submissions.filter((s) => (s as any).status === "submitted").length,
      reviewed: submissions.filter((s) => (s as any).status === "reviewed").length,
      approved: submissions.filter((s) => (s as any).status === "approved").length,
      rejected: submissions.filter((s) => (s as any).status === "rejected").length,
    };
    return counts;
  };

  const counts = getStatusCounts();

  const handleViewSubmission = (submission: ProposalSubmission | ProposalSubmissionV2) => {
    setSelectedSubmission(submission as ProposalSubmissionV2);
    setDialogOpen(true);
  };

  const handleUpdateSubmissions = async () => {
    // Reload submissions after review update
    try {
      const allSubmissions = await submissionServiceV2.getAllSubmissions();
      setSubmissions(allSubmissions);
    } catch (error) {
      console.error("Error reloading submissions:", error);
    }
  };

  return (
    <div className="space-y-6">
      <ProposalReviewDialog
        proposal={selectedSubmission}
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setSelectedSubmission(null);
        }}
        adminId={user?.id || ""}
        adminName={user?.name || "Admin"}
        isAdmin={true}
        onUpdate={handleUpdateSubmissions}
      />
      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{counts.total}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{counts.submitted}</div>
            <div className="text-sm text-muted-foreground">Submitted</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{counts.reviewed}</div>
            <div className="text-sm text-muted-foreground">Reviewed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{counts.approved}</div>
            <div className="text-sm text-muted-foreground">Approved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{counts.rejected}</div>
            <div className="text-sm text-muted-foreground">Rejected</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer, preparer, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent className="bg-popover z-50">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="reviewed">Reviewed</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Submissions List */}
      <div className="space-y-4">
        <h3 className="font-semibold">
          Proposals ({filteredSubmissions.length})
        </h3>

        {filteredSubmissions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              No proposals found matching your criteria.
            </CardContent>
          </Card>
        ) : (
          filteredSubmissions.map((submission) => (
            <Card key={(submission as any).id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">
                        {(submission as any).customerName}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {(submission as any).requirementType}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor((submission as any).status)}>
                    {(submission as any).status?.charAt(0).toUpperCase() + (submission as any).status?.slice(1)}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="grid md:grid-cols-3 gap-4 text-sm flex-1">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-4 h-4" />
                      <span>{(submission as any).preparedBy}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date((submission as any).submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="font-semibold text-primary">
                      {/* Format V2 numeric revenue, otherwise show the stored string */}
                      {typeof (submission as any).finalRevenue === "number"
                        ? (submission as any).finalRevenue !== undefined
                          ? calculationServiceV2.formatCurrency((submission as any).finalRevenue)
                          : ""
                        : (submission as any).finalRevenue || (submission as any).expectedRevenue}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleViewSubmission(submission)}
                    size="sm"
                    className="gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default SubmissionsView;
