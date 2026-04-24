import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ScanSearch,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { useAlertStore } from "@/lib/store";

interface AuditResult {
  id: string;
  name: string;
  valid: boolean;
  reason: string;
}

interface PhotoAuditProps {
  onComplete?: (removed: number) => void;
}

export function PhotoAudit({ onComplete }: PhotoAuditProps) {
  const { alerts, deleteAlert } = useAlertStore();
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [results, setResults] = useState<AuditResult[]>([]);
  const [currentlyChecking, setCurrentlyChecking] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  // Auto-run audit on mount
  useEffect(() => {
    runAudit();
  }, []);

  const runAudit = async () => {
    if (alerts.length === 0) {
      setStatus("done");
      return;
    }

    setStatus("running");
    setResults([]);
    setProgress(0);

    try {
      const reports = alerts.map((a) => ({
        id: a.id,
        name: a.name,
        photo: a.photo,
      }));

      // Show progress per item
      const batchResults: AuditResult[] = [];
      let done = 0;

      for (const report of reports) {
        setCurrentlyChecking(report.name);
        try {
          const res = await fetch("/api/ai/validate-face", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ photo: report.photo, name: report.name }),
          });
          const data = await res.json();
          batchResults.push({
            id: report.id,
            name: report.name,
            valid: data.valid,
            reason: data.reason || (data.valid ? "Clear front-facing face" : "Invalid photo"),
          });
        } catch {
          batchResults.push({
            id: report.id,
            name: report.name,
            valid: false,
            reason: "Could not validate photo",
          });
        }
        done++;
        setProgress(Math.round((done / reports.length) * 100));
        setResults([...batchResults]);
      }

      // Auto-remove invalid reports
      const invalid = batchResults.filter((r) => !r.valid);
      invalid.forEach((r) => deleteAlert(r.id));

      setStatus("done");
      setCurrentlyChecking("");
      onComplete?.(invalid.length);
    } catch {
      setStatus("done");
      setCurrentlyChecking("");
    }
  };

  if (dismissed) return null;

  const invalid = results.filter((r) => !r.valid);
  const valid = results.filter((r) => r.valid);

  if (status === "idle") return null;

  return (
    <Card className="bg-slate-800/80 border-blue-500/30 mb-6">
      <CardContent className="pt-4 pb-4">
        {status === "running" ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="bg-purple-500/20 p-2 rounded-lg">
                <ScanSearch className="h-5 w-5 text-purple-400 animate-pulse" />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">AI Photo Audit Running</p>
                <p className="text-slate-400 text-xs">
                  Checking: <span className="text-blue-300">{currentlyChecking}</span>
                  {" "}· {results.length}/{alerts.length} reports checked
                </p>
              </div>
              <span className="text-purple-400 font-bold text-sm">{progress}%</span>
            </div>

            {/* Progress bar */}
            <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-purple-500 h-full transition-all duration-300 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Live results */}
            {results.length > 0 && (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {results.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-xs">
                    {r.valid ? (
                      <CheckCircle className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                    )}
                    <span className={r.valid ? "text-slate-300" : "text-red-300"}>{r.name}</span>
                    <span className="text-slate-500 truncate">{r.reason}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${invalid.length > 0 ? "bg-red-500/20" : "bg-green-500/20"}`}>
                  {invalid.length > 0 ? (
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-green-400" />
                  )}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Photo Audit Complete</p>
                  <p className="text-slate-400 text-xs">
                    {invalid.length === 0
                      ? `All ${valid.length} reports have valid front-facing photos`
                      : `${invalid.length} report${invalid.length !== 1 ? "s" : ""} removed · ${valid.length} valid`}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setDismissed(true)}
                className="text-slate-500 hover:text-slate-300 h-7 px-2 text-xs"
              >
                Dismiss
              </Button>
            </div>

            {results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                      r.valid
                        ? "bg-green-500/10 border border-green-500/20"
                        : "bg-red-500/10 border border-red-500/20"
                    }`}
                  >
                    {r.valid ? (
                      <CheckCircle className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className={`font-medium ${r.valid ? "text-green-300" : "text-red-300"}`}>
                        {r.name}
                      </span>
                      <span className="text-slate-500 ml-1 truncate block">{r.reason}</span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs flex-shrink-0 ${
                        r.valid
                          ? "text-green-400 border-green-400/50"
                          : "text-red-400 border-red-400/50"
                      }`}
                    >
                      {r.valid ? "Valid" : "Removed"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {invalid.length > 0 && (
              <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                {invalid.length} report{invalid.length !== 1 ? "s" : ""} with invalid photos (no clear front-facing face) have been automatically removed from the system.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
