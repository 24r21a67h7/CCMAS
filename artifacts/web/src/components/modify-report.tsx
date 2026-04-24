import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle, Edit, MapPin, Clock, AlertTriangle, Eye, XCircle } from "lucide-react";
import { useAlertStore, type MissingChild } from "@/lib/store";
import { getHoursSinceReport } from "@/lib/india-data";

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

export function ModifyReport() {
  const { alerts, updateAlert } = useAlertStore();
  const [, navigate] = useLocation();
  const [selectedCase, setSelectedCase] = useState<MissingChild | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);
  const [closeNotes, setCloseNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    age: "",
    description: "",
    dressDescription: "",
    lastSeenLocation: "",
    lastSeenCity: "",
    contactName: "",
    contactPhone: "",
    officerBadgeNumber: "",
    officerStation: "",
    officerPosition: "",
    status: "" as "Missing" | "Found" | "Closed",
    additionalInfo: "",
    resolutionNotes: "",
  });

  const openEditDialog = (caseItem: MissingChild) => {
    setSelectedCase(caseItem);
    setEditForm({
      name: caseItem.name,
      age: String(caseItem.age),
      description: caseItem.description,
      dressDescription: caseItem.dressDescription,
      lastSeenLocation: caseItem.lastSeenLocation,
      lastSeenCity: caseItem.lastSeenCity,
      contactName: caseItem.contactName,
      contactPhone: caseItem.contactPhone,
      officerBadgeNumber: caseItem.officerBadgeNumber || "",
      officerStation: caseItem.officerStation || "",
      officerPosition: caseItem.officerPosition || "",
      status: caseItem.status,
      additionalInfo: caseItem.additionalInfo || "",
      resolutionNotes: caseItem.resolutionNotes || "",
    });
    setSaveSuccess(false);
    setIsEditDialogOpen(true);
  };

  const openCloseDialog = (caseItem: MissingChild) => {
    setSelectedCase(caseItem);
    setCloseNotes("");
    setIsCloseDialogOpen(true);
  };

  const handleSaveChanges = async () => {
    if (!selectedCase) return;
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    updateAlert(selectedCase.id, {
      name: editForm.name,
      age: parseInt(editForm.age),
      description: editForm.description,
      dressDescription: editForm.dressDescription,
      lastSeenLocation: editForm.lastSeenLocation,
      lastSeenCity: editForm.lastSeenCity,
      contactName: editForm.contactName,
      contactPhone: editForm.contactPhone,
      officerBadgeNumber: editForm.officerBadgeNumber,
      officerStation: editForm.officerStation,
      officerPosition: editForm.officerPosition,
      status: editForm.status,
      additionalInfo: editForm.additionalInfo,
      resolutionNotes: editForm.resolutionNotes,
    });
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setIsEditDialogOpen(false);
      setSaveSuccess(false);
    }, 1500);
  };

  const handleCloseCase = () => {
    if (!selectedCase) return;
    updateAlert(selectedCase.id, {
      status: "Closed",
      resolutionNotes: closeNotes.trim() || "Case closed by officer.",
    });
    setIsCloseDialogOpen(false);
    setSelectedCase(null);
    setCloseNotes("");
  };

  const statusColor = (status: string) => {
    if (status === "Missing") return "bg-red-500/20 text-red-300 border-red-400/50";
    if (status === "Found") return "bg-green-500/20 text-green-300 border-green-400/50";
    return "bg-slate-500/20 text-slate-300 border-slate-400/50";
  };

  return (
    <div className="space-y-4">
      {alerts.length === 0 ? (
        <Card className="bg-slate-900/30 border-blue-500/30">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground">No cases found</p>
          </CardContent>
        </Card>
      ) : (
        alerts.map((caseItem) => (
          <Card
            key={caseItem.id}
            className="bg-blue-900/30 border-blue-400/30 hover:border-blue-300/50 transition-colors"
            data-testid={`card-case-${caseItem.id}`}
          >
            <CardContent className="pt-4 pb-4">
              <div className="flex gap-4">
                {caseItem.photo && (
                  <img
                    src={caseItem.photo}
                    alt={caseItem.name}
                    className="w-16 h-16 rounded-lg object-cover border-2 border-blue-400/30 flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <h3 className="font-bold text-white">{caseItem.name}</h3>
                      <p className="text-sm text-blue-200">
                        {caseItem.age} years · {caseItem.gender}
                      </p>
                    </div>
                    <Badge variant="outline" className={`text-xs ${statusColor(caseItem.status)}`}>
                      {caseItem.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {caseItem.lastSeenCity}, {caseItem.lastSeenState}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimeAgo(new Date(caseItem.reportedAt))}
                    </span>
                    {(caseItem.leads?.length ?? 0) > 0 && (
                      <span className="text-blue-400">
                        {caseItem.leads!.length} lead{caseItem.leads!.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">{caseItem.description}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-blue-500/20">
                <Button
                  size="sm"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white border-0"
                  onClick={() => navigate(`/case/${caseItem.id}`)}
                  data-testid={`button-view-case-${caseItem.id}`}
                >
                  <Eye className="h-3.5 w-3.5 mr-1.5" />
                  View Details
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-blue-400/50 text-blue-300 hover:bg-blue-800/50"
                  onClick={() => openEditDialog(caseItem)}
                  data-testid={`button-edit-case-${caseItem.id}`}
                >
                  <Edit className="h-3.5 w-3.5 mr-1.5" />
                  Edit
                </Button>
                {caseItem.status !== "Closed" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-500/50 text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
                    onClick={() => openCloseDialog(caseItem)}
                    data-testid={`button-close-case-${caseItem.id}`}
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1.5" />
                    Close Case
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-800 border-blue-500/40 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Edit className="h-5 w-5 text-blue-400" />
              Modify Report: {selectedCase?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Update the case details. Changes will be reflected immediately across the system.
            </DialogDescription>
          </DialogHeader>

          {saveSuccess ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="h-14 w-14 text-green-500 mb-3" />
              <h3 className="text-xl font-bold text-green-400 mb-1">Report Updated Successfully</h3>
              <p className="text-slate-400 text-sm">Changes have been saved and published.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-200">Child's Name</Label>
                  <Input
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Age</Label>
                  <Input
                    type="number"
                    value={editForm.age}
                    onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-age"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Physical Description</Label>
                <Textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="bg-slate-700 border-slate-500 text-white"
                  rows={2}
                  data-testid="textarea-edit-description"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Dress Description</Label>
                <Input
                  value={editForm.dressDescription}
                  onChange={(e) => setEditForm({ ...editForm, dressDescription: e.target.value })}
                  className="bg-slate-700 border-slate-500 text-white"
                  data-testid="input-edit-dress"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-200">Last Seen Location</Label>
                  <Input
                    value={editForm.lastSeenLocation}
                    onChange={(e) => setEditForm({ ...editForm, lastSeenLocation: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-location"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">City</Label>
                  <Input
                    value={editForm.lastSeenCity}
                    onChange={(e) => setEditForm({ ...editForm, lastSeenCity: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-city"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-200">Officer Name</Label>
                  <Input
                    value={editForm.contactName}
                    onChange={(e) => setEditForm({ ...editForm, contactName: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-contact-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Contact</Label>
                  <Input
                    value={editForm.contactPhone}
                    onChange={(e) => setEditForm({ ...editForm, contactPhone: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    data-testid="input-edit-contact-phone"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-200">Position</Label>
                  <Input
                    value={editForm.officerPosition}
                    onChange={(e) => setEditForm({ ...editForm, officerPosition: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    placeholder="Inspector, SI..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Badge Number</Label>
                  <Input
                    value={editForm.officerBadgeNumber}
                    onChange={(e) => setEditForm({ ...editForm, officerBadgeNumber: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    placeholder="DL-1234"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">Station</Label>
                  <Input
                    value={editForm.officerStation}
                    onChange={(e) => setEditForm({ ...editForm, officerStation: e.target.value })}
                    className="bg-slate-700 border-slate-500 text-white"
                    placeholder="Police Station name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Status</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, status: value as "Missing" | "Found" | "Closed" })
                  }
                >
                  <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Missing">Missing</SelectItem>
                    <SelectItem value="Found">Found</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Additional Information</Label>
                <Textarea
                  value={editForm.additionalInfo}
                  onChange={(e) => setEditForm({ ...editForm, additionalInfo: e.target.value })}
                  className="bg-slate-700 border-slate-500 text-white"
                  rows={2}
                  placeholder="Additional details or leads..."
                  data-testid="textarea-edit-additional"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-200">Resolution Notes</Label>
                <Input
                  value={editForm.resolutionNotes}
                  onChange={(e) => setEditForm({ ...editForm, resolutionNotes: e.target.value })}
                  className="bg-slate-700 border-slate-500 text-white"
                  placeholder="Add notes if case is resolved or closed"
                  data-testid="input-edit-resolution"
                />
              </div>
            </div>
          )}

          {!saveSuccess && (
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                className="border-slate-500 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveChanges}
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                data-testid="button-save-changes"
              >
                {isSaving ? (
                  <>
                    <span className="animate-spin mr-2 inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Close Case Confirmation Dialog */}
      <Dialog open={isCloseDialogOpen} onOpenChange={setIsCloseDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-600/50 text-white">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="h-5 w-5 text-slate-400" />
              Close Case: {selectedCase?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Closing this case will mark it as inactive. Add closure notes below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label className="text-slate-200">Closure Notes (optional)</Label>
            <Textarea
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
              className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-500"
              rows={3}
              placeholder="Reason for closing case, outcome, or additional notes..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCloseDialogOpen(false)}
              className="border-slate-500 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCloseCase}
              className="bg-slate-600 hover:bg-slate-500 text-white"
              data-testid="button-confirm-close"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Close Case
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
