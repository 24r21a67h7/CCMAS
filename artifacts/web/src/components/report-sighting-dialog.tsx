import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Eye, Loader2, CheckCircle, AlertTriangle } from "lucide-react";

interface ReportSightingDialogProps {
  caseId: string;
  childName: string;
}

export function ReportSightingDialog({ caseId, childName }: ReportSightingDialogProps) {
  const [open, setOpen] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reset = () => {
    setReporterName("");
    setReporterPhone("");
    setLocation("");
    setDescription("");
    setError(null);
    setSuccess(null);
    setSubmitting(false);
  };

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);
    if (description.trim().length < 5) {
      setError("Please describe what you saw (at least a few words).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/sightings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          location: location.trim() || undefined,
          reporterName: reporterName.trim() || undefined,
          reporterPhone: reporterPhone.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not submit sighting. Please try again.");
        setSubmitting(false);
        return;
      }
      setSuccess(
        data?.message ||
          "Thank you. Your sighting has been forwarded to the assigned officer.",
      );
      setSubmitting(false);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="bg-amber-600 hover:bg-amber-700 text-white"
          data-testid={`button-report-sighting-${caseId}`}
        >
          <Eye className="h-4 w-4 mr-1.5" />
          Report a Sighting
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-amber-500" />
            Report a sighting of {childName}
          </DialogTitle>
          <DialogDescription>
            If you have seen this child or have any information, share what you
            know. Tips go directly to the assigned officer for review.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="rounded-md border border-green-500/40 bg-green-500/10 p-4 text-sm">
            <div className="flex items-center gap-2 text-green-400 font-semibold mb-1">
              <CheckCircle className="h-5 w-5" />
              Sighting submitted
            </div>
            <p className="text-green-200">{success}</p>
            <p className="text-xs text-amber-300 mt-3">
              In an emergency, also call Police <strong>112</strong> or Child
              Helpline <strong>1098</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="sighting-name">Your name (optional)</Label>
              <Input
                id="sighting-name"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Anonymous if left blank"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sighting-phone">Your phone (optional)</Label>
              <Input
                id="sighting-phone"
                value={reporterPhone}
                onChange={(e) => setReporterPhone(e.target.value)}
                placeholder="So police can follow up"
                inputMode="tel"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sighting-location">Where did you see them?</Label>
              <Input
                id="sighting-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Area, landmark, city"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sighting-desc">
                What did you see? <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="sighting-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the child, time, who they were with, direction they went, etc."
                rows={4}
              />
            </div>

            {error && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-300">{error}</p>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Do not approach the child. In an emergency, call Police{" "}
              <strong>112</strong> or Child Helpline <strong>1098</strong>.
            </p>
          </div>
        )}

        <DialogFooter>
          {success ? (
            <Button onClick={() => setOpen(false)}>Close</Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit Sighting"
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
