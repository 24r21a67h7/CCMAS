import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  MapPin,
  Phone,
  User,
  Image as ImageIcon,
} from "lucide-react";
import { useAlertStore } from "@/lib/store";
import { useAuthorizedAuth } from "@/lib/auth-store";

export function HqReviewPanel() {
  const { alerts, updateAlertAndSync } = useAlertStore();
  const { user } = useAuthorizedAuth();
  const [activeTab, setActiveTab] = useState<"pending" | "decided">("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pending = useMemo(
    () => alerts.filter((a) => (a.aiReviewStatus || "Pending") === "Pending" && a.status !== "Closed"),
    [alerts]
  );
  const decided = useMemo(
    () => alerts.filter((a) => a.aiReviewStatus && a.aiReviewStatus !== "Pending"),
    [alerts]
  );

  const list = activeTab === "pending" ? pending : decided;
  const selected = list.find((c) => c.id === selectedId) || list[0] || null;

  const decide = async (
    id: string,
    decision: "Passed" | "FalseReport" | "NeedsModification"
  ) => {
    setBusyId(id);
    const note = notesById[id]?.trim();
    const reviewer = user ? `${user.position} ${user.username}` : "HQ";
    const auto =
      decision === "Passed"
        ? `Approved by HQ (${reviewer}) — alert is broadcast to all registered users in the area.`
        : decision === "FalseReport"
        ? `Marked as false report by HQ (${reviewer}). Alert will not be broadcast.`
        : `Sent back for modifications by HQ (${reviewer}). The reporting officer should update the report.`;
    try {
      await updateAlertAndSync(id, {
        aiReviewStatus: decision,
        aiReviewNotes: note ? `${auto} Notes: ${note}` : auto,
        aiReviewedAt: new Date(),
      });
    } finally {
      setBusyId(null);
      setNotesById((m) => ({ ...m, [id]: "" }));
    }
  };

  const statusBadge = (s?: string) => {
    if (s === "Passed")
      return (
        <Badge className="bg-green-500/20 text-green-200 border-green-400/50">
          <CheckCircle className="h-3 w-3 mr-1" /> Approved
        </Badge>
      );
    if (s === "FalseReport")
      return (
        <Badge className="bg-red-500/20 text-red-200 border-red-400/50">
          <XCircle className="h-3 w-3 mr-1" /> False Report
        </Badge>
      );
    if (s === "NeedsModification")
      return (
        <Badge className="bg-amber-500/20 text-amber-200 border-amber-400/50">
          <AlertTriangle className="h-3 w-3 mr-1" /> Needs Modification
        </Badge>
      );
    return (
      <Badge className="bg-amber-500/20 text-amber-200 border-amber-400/50">
        <Clock className="h-3 w-3 mr-1" /> Pending
      </Badge>
    );
  };

  return (
    <Card className="bg-slate-800/90 border-purple-500/30 mb-6">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-purple-500/20 p-2 rounded-lg">
              <ShieldCheck className="h-5 w-5 text-purple-300" />
            </div>
            <div>
              <CardTitle className="text-white text-base font-bold">Headquarters Review Queue</CardTitle>
              <p className="text-slate-400 text-xs mt-0.5">
                {pending.length} pending · {decided.length} decided
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={activeTab === "pending" ? "default" : "outline"}
              onClick={() => { setActiveTab("pending"); setSelectedId(null); }}
              className={activeTab === "pending" ? "bg-amber-500 hover:bg-amber-600 text-slate-900" : "border-slate-600 text-slate-300"}
            >
              Pending ({pending.length})
            </Button>
            <Button
              size="sm"
              variant={activeTab === "decided" ? "default" : "outline"}
              onClick={() => { setActiveTab("decided"); setSelectedId(null); }}
              className={activeTab === "decided" ? "bg-blue-500 hover:bg-blue-600 text-white" : "border-slate-600 text-slate-300"}
            >
              Decided ({decided.length})
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 px-5 pb-4">
        {list.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            <CheckCircle className="h-12 w-12 mx-auto text-green-500/50 mb-2" />
            {activeTab === "pending"
              ? "No reports awaiting review. Great work!"
              : "No decisions made yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-4">
            {/* Queue list */}
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {list.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left rounded-lg border p-3 transition ${
                    (selected?.id === c.id)
                      ? "bg-blue-500/10 border-blue-400/60"
                      : "bg-slate-700/40 border-slate-600/50 hover:bg-slate-700/70"
                  }`}
                  data-testid={`hq-queue-item-${c.id}`}
                >
                  <div className="flex items-center gap-3">
                    {c.photo ? (
                      <img
                        src={c.photo}
                        alt={c.name}
                        className="w-12 h-12 rounded object-cover flex-shrink-0 border border-slate-600"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <ImageIcon className="h-5 w-5 text-slate-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{c.name}</p>
                      <p className="text-slate-400 text-xs truncate">
                        {c.age} yrs · {c.lastSeenCity}, {c.lastSeenState}
                      </p>
                    </div>
                    {statusBadge(c.aiReviewStatus)}
                  </div>
                </button>
              ))}
            </div>

            {/* Detail / decision pane */}
            {selected && (
              <div className="rounded-lg border border-slate-600/60 bg-slate-700/30 p-4 space-y-3">
                <div className="flex items-start gap-3">
                  {selected.photo && (
                    <img
                      src={selected.photo}
                      alt={selected.name}
                      className="w-32 h-32 rounded object-cover border border-blue-400/40"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-white font-bold text-lg">{selected.name}</h3>
                      {statusBadge(selected.aiReviewStatus)}
                    </div>
                    <p className="text-slate-300 text-sm mt-1">
                      <User className="inline h-3.5 w-3.5 mr-1 text-blue-300" />
                      {selected.age} years · {selected.gender}
                    </p>
                    <p className="text-slate-300 text-sm">
                      <MapPin className="inline h-3.5 w-3.5 mr-1 text-red-400" />
                      {selected.lastSeenLocation}, {selected.lastSeenCity}, {selected.lastSeenState}
                    </p>
                    <p className="text-slate-300 text-sm">
                      <Phone className="inline h-3.5 w-3.5 mr-1 text-green-400" />
                      {selected.contactPhone} · {selected.contactName}
                    </p>
                  </div>
                </div>

                <div className="text-sm text-slate-300 space-y-1.5 bg-slate-800/40 rounded p-3 border border-slate-700">
                  <p><span className="text-slate-400">Description:</span> {selected.description}</p>
                  <p><span className="text-slate-400">Clothing:</span> {selected.dressDescription}</p>
                  {selected.additionalInfo && (
                    <p><span className="text-slate-400">Additional:</span> {selected.additionalInfo}</p>
                  )}
                  {selected.aiReviewNotes && (
                    <p className="text-amber-200/90 text-xs pt-1 border-t border-slate-700">
                      <span className="text-amber-400">HQ note:</span> {selected.aiReviewNotes}
                    </p>
                  )}
                </div>

                {(selected.aiReviewStatus || "Pending") === "Pending" ? (
                  <>
                    <Textarea
                      value={notesById[selected.id] || ""}
                      onChange={(e) => setNotesById((m) => ({ ...m, [selected.id]: e.target.value }))}
                      placeholder="Optional review note for the reporting officer..."
                      className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                      rows={2}
                      data-testid={`hq-note-${selected.id}`}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <Button
                        type="button"
                        onClick={() => decide(selected.id, "Passed")}
                        disabled={busyId === selected.id}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid={`hq-approve-${selected.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-1.5" />
                        Approve & Broadcast
                      </Button>
                      <Button
                        type="button"
                        onClick={() => decide(selected.id, "NeedsModification")}
                        disabled={busyId === selected.id}
                        variant="outline"
                        className="border-amber-500/60 text-amber-300 hover:bg-amber-500/10"
                        data-testid={`hq-modify-${selected.id}`}
                      >
                        <AlertTriangle className="h-4 w-4 mr-1.5" />
                        Needs Modification
                      </Button>
                      <Button
                        type="button"
                        onClick={() => decide(selected.id, "FalseReport")}
                        disabled={busyId === selected.id}
                        variant="outline"
                        className="border-red-500/60 text-red-300 hover:bg-red-500/10"
                        data-testid={`hq-reject-${selected.id}`}
                      >
                        <XCircle className="h-4 w-4 mr-1.5" />
                        Mark as False
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => decide(selected.id, "Pending" as any)}
                      className="border-slate-500 text-slate-300"
                    >
                      Reopen for Review
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
