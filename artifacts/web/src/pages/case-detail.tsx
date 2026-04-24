import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Link } from "wouter";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Radio,
  Globe,
  FileText,
  Plus,
  ArrowLeft,
  XCircle,
} from "lucide-react";
import { useAlertStore, type MissingChild, type Lead } from "@/lib/store";
import { getHoursSinceReport } from "@/lib/india-data";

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
}

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { alerts, addLead } = useAlertStore();
  const caseItem = alerts.find((a) => a.id === params.id) as MissingChild | undefined;

  const [newLeadDesc, setNewLeadDesc] = useState("");
  const [newLeadLocation, setNewLeadLocation] = useState("");
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [localLeads, setLocalLeads] = useState<LeadWithBroadcast[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [broadcastingLeadId, setBroadcastingLeadId] = useState<string | null>(null);

  useEffect(() => {
    if (caseItem) {
      setLocalLeads((caseItem.leads || []).map((l) => ({ ...l })));
    }
  }, [caseItem?.id]);

  if (!caseItem) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <XCircle className="h-16 w-16 text-red-400 mx-auto mb-4 opacity-60" />
            <h2 className="text-2xl font-bold text-white mb-2">Case Not Found</h2>
            <p className="text-slate-400 mb-6">This case may have been closed or removed.</p>
            <Button onClick={() => navigate("/authorized")} className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Portal
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
        broadcastedTo: isExpanded ? ["National"] : [caseItem.lastSeenState],
        broadcastResult,
      };
      addLead(caseItem.id, { ...lead, broadcastedTo: leadWithBroadcast.broadcastedTo });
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
        prev.map((l) => l.id === lead.id ? { ...l, broadcastedTo: ["National"], broadcastResult } : l)
      );
    } catch {
      setLocalLeads((prev) =>
        prev.map((l) => l.id === lead.id ? { ...l, broadcastedTo: ["National"] } : l)
      );
    }
    setBroadcastingLeadId(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Page Header */}
        <div className="bg-slate-800 border-b border-slate-700 py-4">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Link
                  href="/authorized"
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                    <h1 className="text-lg font-bold text-white">Case Details</h1>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Report ID: {caseItem.id} · Reported:{" "}
                    {new Date(caseItem.reportedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className={`text-sm px-3 py-1 ${statusColor(caseItem.status)}`}>
                {caseItem.status}
              </Badge>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Child Details */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
            <div className="flex gap-5">
              {caseItem.photo && (
                <img
                  src={caseItem.photo}
                  alt={caseItem.name}
                  className="w-32 h-32 rounded-xl object-cover border-2 border-blue-400/30 flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 font-medium mb-1">Missing Child</p>
                <h2 className="text-3xl font-bold text-white">{caseItem.name}</h2>
                <p className="text-slate-300 mt-1 text-lg">{caseItem.age} years old · {caseItem.gender}</p>
                <div className="mt-3 space-y-1">
                  <p className="text-xs text-slate-400 font-medium">Physical Description</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{caseItem.description}</p>
                  {caseItem.dressDescription && (
                    <p className="text-sm text-slate-400">
                      <span className="text-slate-500">Wearing: </span>{caseItem.dressDescription}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Officer & Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Officer Card */}
            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-500/20 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-blue-400" />
                </div>
                <p className="font-semibold text-white">Assigned Officer</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Name</p>
                  <p className="text-white font-bold">{caseItem.contactName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Position</p>
                  <p className="text-white font-medium">{caseItem.officerPosition || "Officer"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Badge Number</p>
                  <p className="text-blue-400 font-bold">{caseItem.officerBadgeNumber || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Station</p>
                  <p className="text-white font-medium leading-tight">
                    {caseItem.officerStation || caseItem.lastSeenCity + " PS"}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-xs text-slate-500 mb-0.5">Contact</p>
                <p className="text-green-400 font-semibold text-lg">{caseItem.contactPhone}</p>
              </div>
            </div>

            {/* Location Card */}
            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-red-500/20 p-2 rounded-lg">
                  <MapPin className="h-5 w-5 text-red-400" />
                </div>
                <p className="font-semibold text-white">Last Seen Location</p>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Location</p>
                  <p className="text-white font-bold leading-snug">{caseItem.lastSeenLocation}</p>
                  <p className="text-slate-400 text-sm mt-0.5">{caseItem.lastSeenCity}, {caseItem.lastSeenState}</p>
                </div>
                {hasCoords && (
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Latitude</p>
                      <p className="text-green-400 font-bold">{caseItem.lastSeenLat?.toFixed(4)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Longitude</p>
                      <p className="text-green-400 font-bold">{caseItem.lastSeenLng?.toFixed(4)}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-slate-400 text-sm">
                  <Clock className="h-4 w-4" />
                  <span>Reported {formatTimeAgo(new Date(caseItem.reportedAt))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Map */}
          {hasCoords && (
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-700 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-red-400" />
                <span className="font-medium text-slate-200">Location Map</span>
              </div>
              <div style={{ height: 320 }}>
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
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-amber-400" />
                <p className="font-semibold text-amber-300">Additional Information</p>
              </div>
              <p className="text-amber-100">{caseItem.additionalInfo}</p>
            </div>
          )}

          {/* Resolution Notes */}
          {caseItem.resolutionNotes && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <p className="font-semibold text-green-300">Resolution Notes</p>
              </div>
              <p className="text-green-100">{caseItem.resolutionNotes}</p>
            </div>
          )}

          {/* Investigation Leads */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-blue-400" />
                <p className="font-semibold text-white">Investigation Leads</p>
              </div>
              <Badge variant="outline" className="text-xs text-blue-300 border-blue-400/50">
                {localLeads.length} lead{localLeads.length !== 1 ? "s" : ""}
              </Badge>
            </div>

            <div className="p-5 space-y-3">
              {localLeads.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No leads added yet</p>
              ) : (
                localLeads.map((lead) => (
                  <div key={lead.id} className="bg-slate-900/50 rounded-xl p-4 border border-slate-600/50">
                    <p className="text-slate-200">{lead.description}</p>
                    {lead.location && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        <p className="text-sm text-slate-400">{lead.location}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          {formatTimeAgo(new Date(lead.addedAt))}
                        </span>
                        {lead.broadcastedTo.length > 0 && (
                          <Badge
                            variant="outline"
                            className={`text-xs ${lead.broadcastedTo.includes("National") ? "text-purple-300 border-purple-400/50 bg-purple-500/10" : "text-blue-300 border-blue-400/50 bg-blue-500/10"}`}
                          >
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
                          className="text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-900/30 h-7 px-2"
                        >
                          {broadcastingLeadId === lead.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                          ) : (
                            <Globe className="h-3.5 w-3.5 mr-1" />
                          )}
                          Expand National
                        </Button>
                      )}
                    </div>
                    {lead.broadcastResult && (
                      <div className="mt-3 pt-3 border-t border-slate-700/50">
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

              {caseItem.status === "Missing" && (
                <div className="border-t border-slate-700/50 pt-4 mt-4 space-y-3">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Add New Lead</p>
                  <Textarea
                    value={newLeadDesc}
                    onChange={(e) => setNewLeadDesc(e.target.value)}
                    placeholder="Describe the lead..."
                    className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500 resize-none"
                    rows={2}
                  />
                  <Input
                    value={newLeadLocation}
                    onChange={(e) => setNewLeadLocation(e.target.value)}
                    placeholder="Lead location (optional)"
                    className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
                  />
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-400">
                    <input
                      type="checkbox"
                      checked={isExpanded}
                      onChange={(e) => setIsExpanded(e.target.checked)}
                      className="rounded"
                    />
                    <Globe className="h-4 w-4 text-purple-400" />
                    Broadcast nationally (all states)
                  </label>
                  <Button
                    onClick={handleAddLead}
                    disabled={!newLeadDesc.trim() || isAddingLead}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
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
                  <p className="text-xs text-center text-slate-500">
                    {isExpanded
                      ? "This lead will be sent to all police stations across India"
                      : `This lead will be sent to all police stations in ${caseItem.lastSeenState}`}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Back button */}
          <div className="flex justify-between items-center pt-2 pb-4">
            <Link href="/authorized">
              <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Portal
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
