import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { type MissingChild } from "@/lib/store";
import { getHoursSinceReport } from "@/lib/india-data";

interface AlertCardProps {
  alert: MissingChild;
}

function getUrgencyLevel(reportedAt: Date) {
  const hours = getHoursSinceReport(reportedAt);
  if (hours < 6) return "critical";
  if (hours < 12) return "high";
  if (hours < 24) return "medium";
  return "normal";
}

function formatTimeAgo(date: Date) {
  const hours = getHoursSinceReport(date);
  if (hours < 1) {
    const minutes = Math.floor(hours * 60);
    return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  }
  if (hours < 24) {
    const h = Math.floor(hours);
    return `${h} hour${h !== 1 ? "s" : ""} ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

const urgencyConfig = {
  critical: {
    border: "border-red-500",
    bg: "bg-red-500/10",
    badge: "bg-red-600 text-white",
    label: "CRITICAL - Under 6 Hours",
  },
  high: {
    border: "border-orange-500",
    bg: "bg-orange-500/10",
    badge: "bg-orange-500 text-white",
    label: "HIGH - Under 12 Hours",
  },
  medium: {
    border: "border-yellow-500",
    bg: "bg-yellow-500/10",
    badge: "bg-yellow-500 text-black",
    label: "MEDIUM - Under 24 Hours",
  },
  normal: {
    border: "border-blue-500/50",
    bg: "bg-blue-900/20",
    badge: "bg-blue-600 text-white",
    label: "ACTIVE",
  },
};

export function AlertCard({ alert }: AlertCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const urgency = getUrgencyLevel(new Date(alert.reportedAt));
  const config = urgencyConfig[urgency];

  return (
    <Card className={`border-2 ${config.border} ${config.bg} overflow-hidden`} data-testid={`card-alert-${alert.id}`}>
      <CardContent className="p-0">
        <div className="p-4">
          <div className="flex gap-4">
            {alert.photo && (
              <div className="flex-shrink-0">
                <img
                  src={alert.photo}
                  alt={alert.name}
                  className="w-24 h-24 rounded-lg object-cover border-2 border-white/20"
                  data-testid={`img-alert-${alert.id}`}
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-xl text-white">{alert.name}</h3>
                  <p className="text-sm text-blue-200">
                    {alert.age} years old · {alert.gender}
                  </p>
                </div>
                <div className="flex flex-col gap-1 items-end flex-shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full font-bold ${config.badge}`}>
                    {config.label}
                  </span>
                  {alert.status !== "Missing" && (
                    <Badge variant={alert.status === "Found" ? "default" : "secondary"} className="text-xs">
                      {alert.status}
                    </Badge>
                  )}
                  {alert.aiReviewStatus === "Pending" && (
                    <Badge
                      className="bg-amber-500/20 text-amber-200 border-amber-400/50 text-[10px] px-1.5 py-0.5"
                      title={alert.aiReviewNotes || "Photo not AI-verified — pending manual review"}
                    >
                      Awaiting review
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mt-3">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <MapPin className="h-4 w-4 text-blue-400 flex-shrink-0" />
                  <span className="truncate">{alert.lastSeenLocation}, {alert.lastSeenCity}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-4 w-4 text-blue-400 flex-shrink-0" />
                  <span>{formatTimeAgo(new Date(alert.reportedAt))}</span>
                </div>
              </div>

              <p className="text-sm text-slate-300 mt-2 line-clamp-2">{alert.description}</p>
              <p className="text-sm text-blue-200 mt-1">
                <strong>Wearing:</strong> {alert.dressDescription}
              </p>
            </div>
          </div>

          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
              {alert.additionalInfo && (
                <div>
                  <p className="text-xs text-blue-300 font-semibold uppercase mb-1">Additional Information</p>
                  <p className="text-sm text-slate-300">{alert.additionalInfo}</p>
                </div>
              )}
              {alert.resolutionNotes && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <p className="text-xs text-green-300 font-semibold uppercase mb-1">Resolution</p>
                  <p className="text-sm text-slate-300">{alert.resolutionNotes}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 bg-slate-800/50 rounded-lg p-3">
                <div>
                  <p className="text-xs text-blue-300 font-medium">Reporting Officer</p>
                  <p className="text-sm text-white font-semibold">{alert.contactName}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-300 font-medium">Contact</p>
                  <a href={`tel:${alert.contactPhone}`} className="text-sm text-blue-400 font-bold hover:text-blue-300">
                    {alert.contactPhone}
                  </a>
                </div>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <p className="text-xs text-amber-300 font-semibold">If you have information</p>
                </div>
                <p className="text-xs text-slate-400">
                  Contact police immediately: <strong className="text-blue-400">112</strong> | Child Helpline: <strong className="text-blue-400">1098</strong>
                </p>
              </div>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-3 text-blue-300 hover:text-blue-100 hover:bg-blue-900/30"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid={`button-expand-alert-${alert.id}`}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                View Details & Contact Info
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
