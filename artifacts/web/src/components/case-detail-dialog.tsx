import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Shield,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  User,
  Loader2,
  Radio,
  Globe,
  FileText,
  Plus,
  X,
} from "lucide-react";
import { useAlertStore, type MissingChild, type Lead } from "@/lib/store";
import { getHoursSinceReport } from "@/lib/india-data";

// Fix leaflet default marker icon
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function formatTimeAgo(date: Date) {
  const hours = getHoursSinceReport(date);
  if (hours < 1) {
    const minutes = Math.floor(hours * 60);
    return `${minutes} min${minutes !== 1 ? "s" : ""} ago`;
  }
  if (hours < 24) {
    const h = Math.floor(hours);
    return `${h} hr${h !== 1 ? "s" : ""} ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

const statusColor = (status: string) => {
  if (status === "Missing") return "bg-red-500/20 text-red-300 border-red-400/50";
  if (status === "Found") return "bg-green-500/20 text-green-300 border-green-400/50";
  return "bg-slate-500/20 text-slate-300 border-slate-400/50";
};

interface BroadcastResult {
  broadcastMessage: string;
  priority: string;
  stationsNotified: number;
  broadcastId: string;
  coverage: string;
}

interface LeadWithBroadcast extends Lead {
  broadcastResult?: BroadcastResult;
  isBroadcasting?: boolean;
}

interface CaseDetailDialogProps {
  caseItem: MissingChild | null;
  open: boolean;
  onClose: () => void;
}

export function CaseDetailDialog({ caseItem, open, onClose }: CaseDetailDialogProps) {
  const { addLead } = useAlertStore();
  const [newLeadDesc, setNewLeadDesc] = useState("");
  const [newLeadLocation, setNewLeadLocation] = useState("");
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [localLeads, setLocalLeads] = useState<LeadWithBroadcast[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [broadcastingLeadId, setBroadcastingLeadId] = useState<string | null>(null);

  useEffect(() => {
    if (caseItem) {
      setLocalLeads((caseItem.leads || []).map((l) => ({ ...l })));
      setIsExpanded(false);
    }
  }, [caseItem]);

  if (!caseItem) return null;

  const hasCoords = caseItem.lastSeenLat != null && caseItem.lastSeenLng != null;

  const handleAddLead = async () => {
    if (!newLeadDesc.trim()) return;
    setIsAddingLead(true);

    const lead: Lead = {
      id: `lead-${Date.now()}`,
      description: newLeadDesc.trim(),
      location: newLeadLocation.trim() || undefined,
      addedAt: new Date(),
      broadcastedTo: [],
    };

    try {
      const res = await fetch("/api/ai/broadcast-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead,
          caseName: caseItem.name,
          childAge: caseItem.age,
          state: caseItem.lastSeenState,
          expanded: isExpanded,
        }),
      });
      const broadcastResult: BroadcastResult = await res.json();
      const leadWithBroadcast: LeadWithBroadcast = {
        ...lead,
        broadcastedTo: isExpanded
          ? ["National"]
          : [caseItem.lastSeenState],
        broadcastResult,
      };
      addLead(caseItem.id, {
        ...lead,
        broadcastedTo: leadWithBroadcast.broadcastedTo,
      });
      setLocalLeads((prev) => [...prev, leadWithBroadcast]);
    } catch {
      const leadWithBroadcast: LeadWithBroadcast = {
        ...lead,
        broadcastedTo: isExpanded ? ["National"] : [caseItem.lastSeenState],
      };
      addLead(caseItem.id, leadWithBroadcast);
      setLocalLeads((prev) => [...prev, leadWithBroadcast]);
    }

    setNewLeadDesc("");
    setNewLeadLocation("");
    setIsAddingLead(false);
  };

  const handleBroadcastExistingLead = async (lead: LeadWithBroadcast) => {
    setBroadcastingLeadId(lead.id);
    try {
      const res = await fetch("/api/ai/broadcast-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead,
          caseName: caseItem.name,
          childAge: caseItem.age,
          state: caseItem.lastSeenState,
          expanded: true,
        }),
      });
      const broadcastResult: BroadcastResult = await res.json();
      setLocalLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? { ...l, broadcastedTo: ["National"], broadcastResult }
            : l
        )
      );
    } catch {
      setLocalLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id ? { ...l, broadcastedTo: ["National"] } : l
        )
      );
    }
    setBroadcastingLeadId(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-blue-500/30 text-white max-w-2xl max-h-[92vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-5 pb-3 border-b border-blue-500/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <DialogTitle className="text-white text-lg">
              Case Details - {caseItem.name}
            </DialogTitle>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Report ID: {caseItem.id} | Reported: {new Date(caseItem.reportedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </DialogHeader>

        <div className="px-6 py-4 space-y-5">
          {/* Child Details */}
          <div className="flex gap-4">
            {caseItem.photo && (
              <img
                src={caseItem.photo}
                alt={caseItem.name}
                className="w-28 h-28 rounded-xl object-cover border-2 border-blue-400/30 flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400 font-medium mb-0.5">Child Name</p>
                  <h2 className="text-2xl font-bold text-white">{caseItem.name}</h2>
                  <p className="text-slate-300 mt-0.5">{caseItem.age} years old · {caseItem.gender}</p>
                </div>
                <Badge variant="outline" className={`text-sm px-3 py-1 ${statusColor(caseItem.status)}`}>
                  {caseItem.status}
                </Badge>
              </div>
              <div className="mt-3">
                <p className="text-xs text-slate-400 font-medium mb-1">Description</p>
                <p className="text-sm text-slate-300 leading-relaxed">{caseItem.description}</p>
                {caseItem.dressDescription && (
                  <p className="text-sm text-slate-400 mt-1">
                    <span className="text-slate-500">Wearing: </span>{caseItem.dressDescription}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Officer & Location Cards */}
          <div className="grid grid-cols-2 gap-4">
            {/* Assigned Officer */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-blue-500/20 p-1.5 rounded-lg">
                  <Shield className="h-4 w-4 text-blue-400" />
                </div>
                <p className="text-sm font-semibold text-slate-200">Assigned Officer</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-slate-500 mb-0.5">Name</p>
                  <p className="text-white font-bold text-sm">{caseItem.contactName}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Position</p>
                  <p className="text-white font-medium">{caseItem.officerPosition || "Officer"}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Badge Number</p>
                  <p className="text-blue-400 font-bold">{caseItem.officerBadgeNumber || "N/A"}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Station</p>
                  <p className="text-white font-medium leading-tight">{caseItem.officerStation || caseItem.lastSeenCity + " PS"}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-700">
                <p className="text-slate-500 text-xs mb-0.5">Contact</p>
                <p className="text-green-400 font-medium text-sm">{caseItem.contactPhone}</p>
              </div>
            </div>

            {/* Last Seen Location */}
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-red-500/20 p-1.5 rounded-lg">
                  <MapPin className="h-4 w-4 text-red-400" />
                </div>
                <p className="text-sm font-semibold text-slate-200">Last Seen Location</p>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <p className="text-slate-500 mb-0.5">Location</p>
                  <p className="text-white font-bold text-sm leading-tight">{caseItem.lastSeenLocation}</p>
                  <p className="text-slate-400">{caseItem.lastSeenCity}, {caseItem.lastSeenState}</p>
                </div>
                {hasCoords && (
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-700">
                    <div>
                      <p className="text-slate-500 mb-0.5">Latitude</p>
                      <p className="text-green-400 font-bold">{caseItem.lastSeenLat?.toFixed(4)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-0.5">Longitude</p>
                      <p className="text-green-400 font-bold">{caseItem.lastSeenLng?.toFixed(4)}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-1 text-slate-400 mt-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatTimeAgo(new Date(caseItem.reportedAt))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Map */}
          {hasCoords && (
            <div className="rounded-xl overflow-hidden border border-slate-700">
              <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-red-400" />
                <span className="text-sm font-medium text-slate-200">Location Map</span>
              </div>
              <div style={{ height: 220 }}>
                <MapContainer
                  center={[caseItem.lastSeenLat!, caseItem.lastSeenLng!]}
                  zoom={14}
                  style={{ height: "100%", width: "100%" }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[caseItem.lastSeenLat!, caseItem.lastSeenLng!]}>
                    <Popup>
                      <strong>{caseItem.name}</strong><br />
                      {caseItem.lastSeenLocation}<br />
                      {caseItem.lastSeenCity}, {caseItem.lastSeenState}
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          )}

          {/* Additional Info */}
          {caseItem.additionalInfo && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-amber-400" />
                <p className="text-sm font-semibold text-amber-300">Additional Information</p>
              </div>
              <p className="text-sm text-amber-100">{caseItem.additionalInfo}</p>
            </div>
          )}

          {/* Resolution Notes */}
          {caseItem.resolutionNotes && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <p className="text-sm font-semibold text-green-300">Resolution Notes</p>
              </div>
              <p className="text-sm text-green-100">{caseItem.resolutionNotes}</p>
            </div>
          )}

          {/* Investigation Leads */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-blue-400" />
                <p className="text-sm font-semibold text-slate-200">Investigation Leads</p>
              </div>
              <Badge variant="outline" className="text-xs text-blue-300 border-blue-400/50">
                {localLeads.length} lead{localLeads.length !== 1 ? "s" : ""}
              </Badge>
            </div>

            <div className="p-4 space-y-3">
              {localLeads.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-2">No leads added yet</p>
              ) : (
                localLeads.map((lead) => (
                  <div key={lead.id} className="bg-slate-900/50 rounded-lg p-3 border border-slate-600/50">
                    <p className="text-sm text-slate-200">{lead.description}</p>
                    {lead.location && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-slate-500" />
                        <p className="text-xs text-slate-400">{lead.location}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          {formatTimeAgo(new Date(lead.addedAt))}
                        </span>
                        {lead.broadcastedTo.length > 0 && (
                          <Badge variant="outline" className={`text-xs ${lead.broadcastedTo.includes("National") ? "text-purple-300 border-purple-400/50 bg-purple-500/10" : "text-blue-300 border-blue-400/50 bg-blue-500/10"}`}>
                            {lead.broadcastedTo.includes("National") ? (
                              <><Globe className="h-2.5 w-2.5 mr-1" />National</>
                            ) : (
                              <><Radio className="h-2.5 w-2.5 mr-1" />{lead.broadcastedTo.join(", ")}</>
                            )}
                          </Badge>
                        )}
                      </div>
                      {!lead.broadcastedTo.includes("National") && caseItem.status === "Missing" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleBroadcastExistingLead(lead)}
                          disabled={broadcastingLeadId === lead.id}
                          className="text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-900/30 h-6 px-2"
                        >
                          {broadcastingLeadId === lead.id ? (
                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          ) : (
                            <Globe className="h-3 w-3 mr-1" />
                          )}
                          Expand National
                        </Button>
                      )}
                    </div>
                    {lead.broadcastResult && (
                      <div className="mt-2 pt-2 border-t border-slate-700/50">
                        <p className="text-xs text-slate-400 italic">{lead.broadcastResult.broadcastMessage}</p>
                        <div className="flex gap-3 mt-1">
                          <span className="text-xs text-blue-400">ID: {lead.broadcastResult.broadcastId}</span>
                          <span className="text-xs text-green-400">{lead.broadcastResult.stationsNotified} stations notified</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* Add New Lead */}
              {caseItem.status === "Missing" && (
                <div className="border-t border-slate-700/50 pt-3 mt-3 space-y-3">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Add New Lead</p>
                  <div className="space-y-2">
                    <Textarea
                      value={newLeadDesc}
                      onChange={(e) => setNewLeadDesc(e.target.value)}
                      placeholder="Lead description..."
                      className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500 text-sm resize-none"
                      rows={2}
                    />
                    <Input
                      value={newLeadLocation}
                      onChange={(e) => setNewLeadLocation(e.target.value)}
                      placeholder="Lead location (optional)"
                      className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                      <input
                        type="checkbox"
                        checked={isExpanded}
                        onChange={(e) => setIsExpanded(e.target.checked)}
                        className="rounded"
                      />
                      <Globe className="h-3.5 w-3.5 text-purple-400" />
                      Broadcast nationally (all states)
                    </label>
                  </div>
                  <Button
                    onClick={handleAddLead}
                    disabled={!newLeadDesc.trim() || isAddingLead}
                    className="w-full bg-red-600 hover:bg-red-700 text-white text-sm"
                  >
                    {isAddingLead ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Broadcasting Lead...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Lead & Broadcast
                      </>
                    )}
                  </Button>
                  {isExpanded && (
                    <p className="text-xs text-purple-400 text-center">
                      This lead will be sent to all police stations across India
                    </p>
                  )}
                  {!isExpanded && (
                    <p className="text-xs text-blue-400 text-center">
                      This lead will be sent to all police stations in {caseItem.lastSeenState}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-700/50 flex justify-end">
          <Button
            onClick={onClose}
            className="bg-slate-700 hover:bg-slate-600 text-white border-0"
          >
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
