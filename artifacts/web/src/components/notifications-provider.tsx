import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Bell, BellOff, MapPin, Check, MessageSquare, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { indianStates, citiesByState } from "@/lib/india-data";
import { useAlertStore } from "@/lib/store";

const STORAGE_KEY = "ccmas-notification-subscription-v1";

type Subscription = {
  city: string;
  stateCode: string;
  stateName: string;
  phone?: string;
  radiusKm?: number;
};

type IncomingAlert = {
  type: string;
  caseId: string;
  name: string;
  age: number;
  city: string;
  state: string;
  stateCode: string;
  photo?: string | null;
  message: string;
  reportedAt: string;
};

type Ctx = {
  subscription: Subscription | null;
  openSubscribe: () => void;
  unsubscribe: () => void;
  unread: number;
  recent: IncomingAlert[];
  markRead: () => void;
};

const NotificationsContext = createContext<Ctx | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}

function apiUrl(path: string): string {
  return `${import.meta.env.BASE_URL}api${path}`.replace(/([^:]\/)\/+/g, "$1");
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const { loadFromApi } = useAlertStore();
  const [subscription, setSubscription] = useState<Subscription | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Subscription) : null;
    } catch {
      return null;
    }
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [chosenState, setChosenState] = useState("");
  const [chosenCity, setChosenCity] = useState("");
  const [phone, setPhone] = useState("");
  const [radiusKm, setRadiusKm] = useState("50");
  const [submitting, setSubmitting] = useState(false);
  const [smsEnabled, setSmsEnabled] = useState<boolean | null>(null);
  const [recent, setRecent] = useState<IncomingAlert[]>([]);
  const [unread, setUnread] = useState(0);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    fetch(apiUrl("/subscribers/status"))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setSmsEnabled(!!d?.smsEnabled))
      .catch(() => setSmsEnabled(false));
  }, []);

  useEffect(() => {
    if (!subscription) {
      const t = setTimeout(() => setDialogOpen(true), 1500);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [subscription]);

  useEffect(() => {
    if (!subscription) {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
      return;
    }

    const params = new URLSearchParams({
      city: subscription.city,
      state: subscription.stateCode,
    });
    const url = `${apiUrl("/notifications/stream")}?${params.toString()}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as IncomingAlert;
        if (data.type === "new-alert") {
          setRecent((prev) => [data, ...prev].slice(0, 20));
          setUnread((n) => n + 1);
          toast({
            title: `Missing Child Alert near ${subscription.city}`,
            description: data.message,
            duration: 12000,
          });
          loadFromApi();
        }
      } catch {
        // ignore non-JSON ping/heartbeat
      }
    };

    es.onerror = () => {
      // EventSource will auto-reconnect; nothing to do
    };

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [subscription, toast, loadFromApi]);

  const openSubscribe = useCallback(() => {
    if (subscription) {
      setChosenState(subscription.stateCode);
      setChosenCity(subscription.city);
      setPhone(subscription.phone ?? "");
      setRadiusKm(String(subscription.radiusKm ?? 50));
    } else {
      setPhone("");
      setRadiusKm("50");
    }
    setDialogOpen(true);
  }, [subscription]);

  const unsubscribe = useCallback(async () => {
    const phoneToRemove = subscription?.phone;
    localStorage.removeItem(STORAGE_KEY);
    setSubscription(null);
    if (phoneToRemove) {
      try {
        await fetch(apiUrl(`/subscribers/${encodeURIComponent(phoneToRemove)}`), {
          method: "DELETE",
        });
      } catch {}
    }
  }, [subscription]);

  const markRead = useCallback(() => setUnread(0), []);

  const handleSubscribe = async () => {
    if (!chosenState || !chosenCity) return;
    setSubmitting(true);
    try {
      const stateName = indianStates.find((s) => s.code === chosenState)?.name || chosenState;
      const trimmedPhone = phone.trim();
      const radiusNum = Number(radiusKm) || 50;

      let normalizedPhone: string | undefined;
      if (trimmedPhone) {
        const resp = await fetch(apiUrl("/subscribers"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: trimmedPhone,
            name: null,
            state: stateName,
            stateCode: chosenState,
            city: chosenCity,
            radiusKm: radiusNum,
          }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          toast({
            title: "Phone subscription failed",
            description: err?.error || "Browser alerts will still work.",
            variant: "destructive" as any,
          });
        } else {
          const data = await resp.json();
          normalizedPhone = data?.phone;
        }
      }

      const sub: Subscription = {
        city: chosenCity,
        stateCode: chosenState,
        stateName,
        phone: normalizedPhone,
        radiusKm: radiusNum,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sub));
      setSubscription(sub);
      setDialogOpen(false);
      toast({
        title: "Subscribed to alerts",
        description: normalizedPhone
          ? `Browser + SMS alerts enabled for ${chosenCity}, ${stateName}.`
          : `Browser alerts enabled for ${chosenCity}, ${stateName}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <NotificationsContext.Provider value={{ subscription, openSubscribe, unsubscribe, unread, recent, markRead }}>
      {children}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-blue-500/40 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Bell className="h-5 w-5 text-blue-400" />
              Get Local Missing-Child Alerts
            </DialogTitle>
            <DialogDescription className="text-slate-300">
              Choose your area for browser alerts. Add your phone number to also get an SMS the moment a child goes missing nearby.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-slate-200">State</Label>
              <Select value={chosenState} onValueChange={(v) => { setChosenState(v); setChosenCity(""); }}>
                <SelectTrigger className="bg-slate-800 border-slate-600 text-white">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="max-h-[260px] overflow-y-auto">
                  {indianStates.map((s) => (
                    <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-200">City</Label>
              <Select value={chosenCity} onValueChange={setChosenCity} disabled={!chosenState}>
                <SelectTrigger className="bg-slate-800 border-slate-600 text-white">
                  <SelectValue placeholder={chosenState ? "Select city" : "Select state first"} />
                </SelectTrigger>
                <SelectContent className="max-h-[260px] overflow-y-auto">
                  {(citiesByState[chosenState] || []).map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 border-t border-slate-700 pt-3">
              <Label className="text-slate-200 flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-blue-400" />
                Mobile number for SMS alerts <span className="text-slate-500 text-xs font-normal">(optional)</span>
              </Label>
              <Input
                type="tel"
                inputMode="tel"
                placeholder="10-digit Indian number, e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
              />
              {smsEnabled === false && (
                <div className="flex items-start gap-1.5 text-xs text-amber-300/90">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>SMS sending isn't configured on this server yet, but your number will be saved and notified once it is.</span>
                </div>
              )}
              {phone && (
                <div className="space-y-1">
                  <Label className="text-slate-300 text-xs">Notify me about cases within</Label>
                  <Select value={radiusKm} onValueChange={setRadiusKm}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-white h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 km</SelectItem>
                      <SelectItem value="25">25 km</SelectItem>
                      <SelectItem value="50">50 km</SelectItem>
                      <SelectItem value="100">100 km</SelectItem>
                      <SelectItem value="250">250 km</SelectItem>
                      <SelectItem value="1000">Anywhere in state</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {subscription && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
                <MapPin className="h-3.5 w-3.5" />
                Currently subscribed:
                <Badge variant="outline" className="text-blue-300 border-blue-500/40">
                  {subscription.city}, {subscription.stateName}
                </Badge>
                {subscription.phone && (
                  <Badge variant="outline" className="text-emerald-300 border-emerald-500/40">
                    SMS: {subscription.phone}
                  </Badge>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            {subscription && (
              <Button type="button" variant="outline" onClick={() => { unsubscribe(); setDialogOpen(false); }} className="border-slate-600 text-slate-300 hover:bg-slate-800">
                <BellOff className="h-4 w-4 mr-1.5" />
                Unsubscribe
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-slate-400">
              Maybe later
            </Button>
            <Button type="button" onClick={handleSubscribe} disabled={!chosenState || !chosenCity || submitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Check className="h-4 w-4 mr-1.5" />
              {submitting ? "Saving..." : subscription ? "Update" : "Subscribe"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </NotificationsContext.Provider>
  );
}
