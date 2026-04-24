import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldAlert,
  Shield,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useAlertStore } from "@/lib/store";

interface ReviewResult {
  reportId: string;
  name: string;
  aiReviewStatus: "Passed" | "FalseReport" | "NeedsModification" | "Pending";
  urgencyLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  photoValid: boolean;
  photoReason: string;
  issues: string[];
  issueCount: number;
  aiReviewNotes: string;
}

interface AiReviewPanelProps {
  onEditCase?: (caseId: string) => void;
}

export function AiReviewPanel({ onEditCase }: AiReviewPanelProps) {
  const { alerts, updateAlert } = useAlertStore();
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [results, setResults] = useState<ReviewResult[]>([]);
  const [currentCase, setCurrentCase] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const runReview = useCallback(async () => {
    const reviewable = alerts.filter((a) => a.status !== "Closed");
    if (reviewable.length === 0) { setStatus("done"); return; }

    setStatus("running");
    setResults([]);
    setProgress(0);

    const batchResults: ReviewResult[] = [];
    let done = 0;

    for (const alert of reviewable) {
      setCurrentCase(alert.name);
      try {
        const res = await fetch("/api/ai/review-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            report: {
              id: alert.id,
              name: alert.name,
              age: alert.age,
              gender: alert.gender,
              photo: alert.photo,
              description: alert.description,
              contactPhone: alert.contactPhone,
              lastSeenLocation: alert.lastSeenLocation,
              status: alert.status,
            },
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const result: ReviewResult = {
            reportId: alert.id,
            name: alert.name,
            aiReviewStatus: data.aiReviewStatus,
            urgencyLevel: data.urgencyLevel,
            photoValid: data.photoValid,
            photoReason: data.photoReason,
            issues: data.issues || [],
            issueCount: data.issueCount || 0,
            aiReviewNotes: data.aiReviewNotes,
          };
          batchResults.push(result);

          // Save AI review results back to store
          updateAlert(alert.id, {
            aiReviewStatus: data.aiReviewStatus,
            aiReviewNotes: data.aiReviewNotes,
            aiReviewedAt: new Date(),
          });
        }
      } catch {
        batchResults.push({
          reportId: alert.id,
          name: alert.name,
          aiReviewStatus: "Pending",
          urgencyLevel: "LOW",
          photoValid: false,
          photoReason: "Review unavailable",
          issues: [],
          issueCount: 0,
          aiReviewNotes: "Could not review at this time.",
        });
      }

      done++;
      setProgress(Math.round((done / reviewable.length) * 100));
      setResults([...batchResults]);
      await new Promise((r) => setTimeout(r, 200));
    }

    setStatus("done");
    setCurrentCase("");
  }, [alerts, updateAlert]);

  useEffect(() => {
    runReview();
  }, []);

  const criticalCount = results.filter((r) => r.urgencyLevel === "CRITICAL").length;
  const highCount = results.filter((r) => r.urgencyLevel === "HIGH").length;
  const falseReports = results.filter((r) => r.aiReviewStatus === "FalseReport").length;
  const needsMod = results.filter((r) => r.aiReviewStatus === "NeedsModification").length;
  const passed = results.filter((r) => r.aiReviewStatus === "Passed").length;

  const displayResults = showAll
    ? results
    : results.filter((r) => r.aiReviewStatus !== "Passed").slice(0, 8);

  const urgencyColor = (level: string) => {
    if (level === "CRITICAL") return "text-red-400 border-red-400/50 bg-red-500/10";
    if (level === "HIGH") return "text-orange-400 border-orange-400/50 bg-orange-500/10";
    if (level === "MEDIUM") return "text-amber-400 border-amber-400/50 bg-amber-500/10";
    return "text-green-400 border-green-400/50 bg-green-500/10";
  };

  const statusIcon = (s: string) => {
    if (s === "Passed") return <CheckCircle className="h-4 w-4 text-green-400" />;
    if (s === "FalseReport") return <XCircle className="h-4 w-4 text-red-400" />;
    if (s === "NeedsModification") return <AlertTriangle className="h-4 w-4 text-amber-400" />;
    return <Clock className="h-4 w-4 text-slate-400" />;
  };

  return (
    <Card className="bg-slate-800/90 border-purple-500/30 mb-6">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-purple-500/20 p-2 rounded-lg">
              <Brain className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <CardTitle className="text-white text-sm font-bold">AI Intelligence Review</CardTitle>
              <p className="text-slate-400 text-xs mt-0.5">
                {status === "running"
                  ? `Reviewing ${currentCase}... ${progress}%`
                  : status === "done"
                  ? `${results.length} reports reviewed · ${falseReports} false · ${needsMod} need updates · ${passed} passed`
                  : "Ready to review all active reports"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {status === "done" && (
              <Button
                size="sm"
                variant="ghost"
                onClick={runReview}
                className="text-purple-400 hover:text-purple-300 h-7 px-2"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExpanded(!expanded)}
              className="text-slate-400 hover:text-white h-7 px-2"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {status === "running" && (
          <div className="mt-3">
            <div className="bg-slate-700 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-500 h-full transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Summary badges */}
        {status === "done" && results.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {criticalCount > 0 && (
              <Badge variant="outline" className="text-red-400 border-red-400/50 bg-red-500/10 text-xs">
                <ShieldAlert className="h-3 w-3 mr-1" />
                {criticalCount} Critical
              </Badge>
            )}
            {highCount > 0 && (
              <Badge variant="outline" className="text-orange-400 border-orange-400/50 bg-orange-500/10 text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {highCount} High Priority
              </Badge>
            )}
            {falseReports > 0 && (
              <Badge variant="outline" className="text-red-400 border-red-400/50 text-xs">
                <XCircle className="h-3 w-3 mr-1" />
                {falseReports} False Reports
              </Badge>
            )}
            {needsMod > 0 && (
              <Badge variant="outline" className="text-amber-400 border-amber-400/50 text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {needsMod} Need Modification
              </Badge>
            )}
            {passed > 0 && (
              <Badge variant="outline" className="text-green-400 border-green-400/50 text-xs">
                <Shield className="h-3 w-3 mr-1" />
                {passed} Verified
              </Badge>
            )}
          </div>
        )}
      </CardHeader>

      {expanded && (
        <CardContent className="pt-0 px-5 pb-4">
          {status === "running" && results.length === 0 && (
            <div className="flex items-center gap-2 py-3 text-slate-400 text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
              AI is analyzing all reports for photo validity, data accuracy, and false entries...
            </div>
          )}

          {(status === "running" && results.length > 0) || status === "done" ? (
            <div className="space-y-2">
              {displayResults.map((r) => (
                <div
                  key={r.reportId}
                  className={`rounded-xl border p-3 ${
                    r.aiReviewStatus === "FalseReport"
                      ? "bg-red-500/10 border-red-500/30"
                      : r.aiReviewStatus === "NeedsModification"
                      ? "bg-amber-500/10 border-amber-500/30"
                      : r.aiReviewStatus === "Passed"
                      ? "bg-green-500/10 border-green-500/20"
                      : "bg-slate-700/40 border-slate-600/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {statusIcon(r.aiReviewStatus)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-white text-sm font-semibold">{r.name}</span>
                          <Badge variant="outline" className={`text-xs ${urgencyColor(r.urgencyLevel)}`}>
                            {r.urgencyLevel}
                          </Badge>
                          {!r.photoValid && (
                            <Badge variant="outline" className="text-xs text-red-400 border-red-400/40">
                              Photo Issue
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{r.aiReviewNotes}</p>
                      </div>
                    </div>
                    {r.aiReviewStatus !== "Passed" && onEditCase && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditCase(r.reportId)}
                        className="text-xs text-blue-400 hover:text-blue-300 h-7 px-2 flex-shrink-0"
                      >
                        Fix Now
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                  </div>

                  {r.issues.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {r.issues.map((issue, idx) => (
                        <div key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-400 text-xs mt-0.5 flex-shrink-0">•</span>
                          <p className="text-xs text-slate-300">{issue}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {r.aiReviewStatus === "FalseReport" && (
                    <div className="mt-2 pt-2 border-t border-red-500/20">
                      <p className="text-xs text-red-300 font-medium">
                        ALERT: This report has been flagged as potentially false. Please verify and modify immediately.
                      </p>
                    </div>
                  )}
                </div>
              ))}

              {status === "done" && results.filter((r) => r.aiReviewStatus !== "Passed").length === 0 && (
                <div className="flex items-center gap-2 py-2 text-green-400 text-sm">
                  <CheckCircle className="h-4 w-4" />
                  All active reports passed AI review — photos valid, data complete.
                </div>
              )}

              {status === "done" && results.length > 8 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowAll(!showAll)}
                  className="w-full text-slate-400 hover:text-white text-xs mt-1"
                >
                  {showAll ? "Show Less" : `Show All ${results.length} Results`}
                </Button>
              )}
            </div>
          ) : null}
        </CardContent>
      )}
    </Card>
  );
}
