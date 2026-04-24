import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ImageIcon,
  CheckCircle,
  AlertTriangle,
  User,
  MapPin,
  Phone,
  Shield,
  XCircle,
  ClipboardCheck,
} from "lucide-react";
import { useAlertStore, type MissingChild } from "@/lib/store";
import { indianStates, citiesByState } from "@/lib/india-data";
import { useAuthorizedAuth } from "@/lib/auth-store";
import { LocationPicker } from "@/components/location-picker";

interface ReportFormProps {
  onSuccess?: () => void;
}

export function ReportForm({ onSuccess }: ReportFormProps) {
  const { saveAlert } = useAlertStore();
  const { user } = useAuthorizedAuth();
  const [selectedState, setSelectedState] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "" as "Male" | "Female" | "Other" | "",
    description: "",
    dressDescription: "",
    lastSeenLocation: "",
    lastSeenLat: null as number | null,
    lastSeenLng: null as number | null,
    lastSeenCity: "",
    contactName: user ? `${user.position} ${user.username}` : "",
    contactPhone: "112",
    officerBadgeNumber: user?.badgeNumber || "",
    officerStation: user?.station || "",
    officerPosition: user?.position || "",
    additionalInfo: "",
  });

  const handlePhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please upload an image file (JPG, PNG, etc.)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image must be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRemovePhoto = useCallback(() => {
    setPhotoPreview("");
    setPhotoError("");
  }, []);

  const handleStateChange = useCallback((stateCode: string) => {
    setSelectedState(stateCode);
    setFormData((prev) => ({ ...prev, lastSeenCity: "" }));
  }, []);

  const [submitError, setSubmitError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!photoPreview) {
      setPhotoError("A recent photograph of the child is required for identification");
      return;
    }
    if (!agreedToTerms) return;

    setIsSubmitting(true);
    const state = indianStates.find((s) => s.code === selectedState);

    const newAlert: MissingChild = {
      id: Date.now().toString(),
      name: formData.name,
      age: parseInt(formData.age),
      gender: formData.gender as "Male" | "Female" | "Other",
      photo: photoPreview,
      description: formData.description,
      dressDescription: formData.dressDescription,
      lastSeenLocation: formData.lastSeenLocation,
      lastSeenLat: formData.lastSeenLat ?? undefined,
      lastSeenLng: formData.lastSeenLng ?? undefined,
      lastSeenCity: formData.lastSeenCity,
      lastSeenState: state?.name || "",
      lastSeenStateCode: selectedState,
      aiReviewStatus: "Pending",
      aiReviewNotes: "Awaiting manual review by Headquarters.",
      aiReviewedAt: new Date(),
      reportedAt: new Date(),
      contactName: formData.contactName,
      contactPhone: formData.contactPhone,
      officerBadgeNumber: formData.officerBadgeNumber,
      officerStation: formData.officerStation,
      officerPosition: formData.officerPosition,
      status: "Missing",
      additionalInfo: formData.additionalInfo,
      leads: [],
    };

    try {
      await useAlertStore.getState().syncToApi(newAlert);
      saveAlert(newAlert);
      setIsSubmitting(false);
      setSubmitted(true);
      if (onSuccess) setTimeout(onSuccess, 2000);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmitError(err?.message || "Could not submit report. Please try again.");
    }
  };

  if (submitted) {
    return (
      <Card className="border-green-500/50 bg-green-500/5">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
          <h3 className="text-2xl font-bold text-green-600 mb-2">Report Submitted Successfully</h3>
          <p className="text-muted-foreground max-w-md">
            Your report for {formData.name || "the child"} in {formData.lastSeenCity},{" "}
            {indianStates.find((s) => s.code === selectedState)?.name} has been queued for
            <strong className="text-amber-600"> review by Headquarters</strong>.
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            Once HQ approves the photo and details, the alert will be broadcast to all registered users in the area.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Photo Upload */}
      <Card className={`border-2 bg-blue-800/50 ${photoError ? "border-destructive" : photoPreview ? "border-blue-400/70" : "border-blue-400/50"}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg text-white">
            <ImageIcon className="h-5 w-5 text-blue-300" />
            <span className="text-blue-300">Child's Photograph</span>
            <span className="text-red-400">*</span>
            <span className="text-xs font-normal text-red-400">(Required)</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!photoPreview ? (
            <div className="border-2 border-dashed border-blue-400/50 rounded-lg p-8 text-center">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 text-blue-400 opacity-50" />
              <p className="text-sm text-blue-200 mb-2">Upload a recent photo of the child</p>
              <p className="text-xs text-blue-300 mb-4">JPG, PNG up to 5MB</p>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
                id="photo-upload"
                data-testid="input-photo-upload"
              />
              <label htmlFor="photo-upload">
                <Button type="button" variant="outline" asChild className="border-blue-400/50 text-blue-300 hover:bg-blue-700/50">
                  <span className="cursor-pointer">Choose Photo</span>
                </Button>
              </label>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <img src={photoPreview} alt="Child photo" className="w-full max-h-64 object-contain rounded-lg" />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleRemovePhoto}
                  className="absolute top-2 right-2"
                >
                  Remove
                </Button>
              </div>

              <div className="rounded-lg p-4 border bg-amber-500/10 border-amber-500/40 flex items-start gap-3">
                <ClipboardCheck className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-100">
                  <p className="font-semibold mb-0.5">Awaiting Headquarters Review</p>
                  <p className="text-amber-200/90 text-xs">
                    Photos and report details are reviewed manually by Headquarters before the alert is broadcast.
                    Please ensure the photo is clear and recent.
                  </p>
                </div>
              </div>
            </div>
          )}
          {photoError && (
            <Alert variant="destructive" className="mt-3">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{photoError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Child Information */}
      <Card className="bg-slate-800/50 border-slate-600/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <User className="h-5 w-5 text-blue-300" />
            Child Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-200">Full Name *</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                placeholder="Child's full name"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
                data-testid="input-child-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age" className="text-slate-200">Age *</Label>
              <Input
                id="age"
                type="number"
                required
                min="0"
                max="18"
                value={formData.age}
                onChange={(e) => setFormData((p) => ({ ...p, age: e.target.value }))}
                placeholder="Age in years"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
                data-testid="input-child-age"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200">Gender *</Label>
            <Select
              value={formData.gender}
              onValueChange={(v) => setFormData((p) => ({ ...p, gender: v as "Male" | "Female" | "Other" }))}
              required
            >
              <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-slate-200">Physical Description *</Label>
            <Textarea
              id="description"
              required
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              placeholder="Height, hair color, complexion, identifying marks..."
              className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              rows={3}
              data-testid="textarea-description"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dressDescription" className="text-slate-200">Dress/Clothing Description *</Label>
            <Input
              id="dressDescription"
              required
              value={formData.dressDescription}
              onChange={(e) => setFormData((p) => ({ ...p, dressDescription: e.target.value }))}
              placeholder="What was the child wearing when last seen?"
              className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              data-testid="input-dress-description"
            />
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card className="bg-slate-800/50 border-slate-600/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <MapPin className="h-5 w-5 text-blue-300" />
            Last Seen Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-200">State *</Label>
              <Select value={selectedState} onValueChange={handleStateChange} required>
                <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-state">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {indianStates.map((state) => (
                    <SelectItem key={state.code} value={state.code}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-200">City *</Label>
              <Select
                value={formData.lastSeenCity}
                onValueChange={(v) => setFormData((p) => ({ ...p, lastSeenCity: v }))}
                disabled={!selectedState}
                required
              >
                <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-city">
                  <SelectValue placeholder={selectedState ? "Select city" : "Select state first"} />
                </SelectTrigger>
                <SelectContent>
                  {(citiesByState[selectedState] || []).map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <LocationPicker
            value={{
              address: formData.lastSeenLocation,
              lat: formData.lastSeenLat,
              lng: formData.lastSeenLng,
            }}
            onChange={(v) =>
              setFormData((p) => ({
                ...p,
                lastSeenLocation: v.address,
                lastSeenLat: v.lat,
                lastSeenLng: v.lng,
              }))
            }
            cityHint={formData.lastSeenCity}
            stateHint={indianStates.find((s) => s.code === selectedState)?.name}
          />
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card className="bg-slate-800/50 border-slate-600/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <Phone className="h-5 w-5 text-blue-300" />
            Reporting Officer Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactName" className="text-slate-200">Officer Name *</Label>
              <Input
                id="contactName"
                required
                value={formData.contactName}
                onChange={(e) => setFormData((p) => ({ ...p, contactName: e.target.value }))}
                placeholder="Reporting officer name"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
                data-testid="input-contact-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone" className="text-slate-200">Contact Number *</Label>
              <Input
                id="contactPhone"
                required
                value={formData.contactPhone}
                onChange={(e) => setFormData((p) => ({ ...p, contactPhone: e.target.value }))}
                placeholder="112"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
                data-testid="input-contact-phone"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="officerPosition" className="text-slate-200">Position</Label>
              <Input
                id="officerPosition"
                value={formData.officerPosition}
                onChange={(e) => setFormData((p) => ({ ...p, officerPosition: e.target.value }))}
                placeholder="Inspector, SI..."
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="officerBadgeNumber" className="text-slate-200">Badge Number</Label>
              <Input
                id="officerBadgeNumber"
                value={formData.officerBadgeNumber}
                onChange={(e) => setFormData((p) => ({ ...p, officerBadgeNumber: e.target.value }))}
                placeholder="DL-1234"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="officerStation" className="text-slate-200">Police Station</Label>
              <Input
                id="officerStation"
                value={formData.officerStation}
                onChange={(e) => setFormData((p) => ({ ...p, officerStation: e.target.value }))}
                placeholder="Station name"
                className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="additionalInfo" className="text-slate-200">Additional Information</Label>
            <Textarea
              id="additionalInfo"
              value={formData.additionalInfo}
              onChange={(e) => setFormData((p) => ({ ...p, additionalInfo: e.target.value }))}
              placeholder="Any other relevant information..."
              className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
              rows={3}
              data-testid="textarea-additional-info"
            />
          </div>
        </CardContent>
      </Card>

      {/* HQ Review Notice */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 flex items-start gap-3">
        <Shield className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-100">
          <p className="font-semibold mb-0.5">Manual Review by Headquarters</p>
          <p className="text-amber-200/90 text-xs">
            Every report is reviewed by Headquarters personnel before being broadcast. They will verify the photo and details, and then approve, request modifications, or mark as a false report.
          </p>
        </div>
      </div>

      {/* Terms */}
      <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
        <Checkbox
          id="terms"
          checked={agreedToTerms}
          onCheckedChange={(v) => setAgreedToTerms(v as boolean)}
          className="mt-0.5"
          data-testid="checkbox-terms"
        />
        <Label htmlFor="terms" className="text-sm text-amber-100 cursor-pointer">
          I confirm that this report is genuine and accurate. I understand that false reports are a criminal offense. This alert will be sent to all community members in the selected area after Headquarters approval.
        </Label>
      </div>

      {submitError && (
        <Alert variant="destructive" className="border-red-500/60 bg-red-500/10">
          <XCircle className="h-4 w-4" />
          <AlertDescription className="text-red-200">
            <strong className="block mb-1">Could not submit report</strong>
            {submitError}
          </AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || !agreedToTerms}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-base"
        data-testid="button-submit-report"
      >
        {isSubmitting ? (
          <>
            <span className="animate-spin mr-2 inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            Submitting Alert...
          </>
        ) : (
          "Submit for HQ Review"
        )}
      </Button>
    </form>
  );
}
