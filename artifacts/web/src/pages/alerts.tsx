import { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AlertCard } from "@/components/alert-card";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";
import { useAlertStore } from "@/lib/store";
import { indianStates, citiesByState, getVisibleStates } from "@/lib/india-data";

function formatRelative(seconds: number): string {
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min${m === 1 ? "" : "s"} ago`;
  const h = Math.floor(m / 60);
  return `${h} hour${h === 1 ? "" : "s"} ago`;
}

export default function AlertsPage() {
  const { alerts, loadFromApi } = useAlertStore();
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [now, setNow] = useState(Date.now());

  const refresh = async () => {
    setIsRefreshing(true);
    try {
      await loadFromApi();
      setLastUpdated(Date.now());
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    refresh();
    const poll = setInterval(refresh, 15000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [selectedState, setSelectedState] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [statusFilter, setStatusFilter] = useState("Missing");

  const availableCities = useMemo(() => {
    if (!selectedState || selectedState === "all") return [];
    return citiesByState[selectedState] || [];
  }, [selectedState]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (statusFilter !== "all" && alert.status !== statusFilter) return false;
      if (!selectedState || selectedState === "all") return true;
      const visibleStates = getVisibleStates(alert.lastSeenStateCode, new Date(alert.reportedAt));
      const isStateVisible = visibleStates.includes(selectedState);
      if (selectedCity && selectedCity !== "all" && alert.lastSeenStateCode === selectedState) {
        return alert.lastSeenCity === selectedCity;
      }
      return isStateVisible;
    });
  }, [alerts, selectedState, selectedCity, statusFilter]);

  const missingCount = alerts.filter((a) => a.status === "Missing").length;
  const foundCount = alerts.filter((a) => a.status === "Found").length;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="bg-slate-800 border-b border-slate-700 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Active Alerts</h1>
                <p className="text-slate-400 mt-1">Missing child alerts across India</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span data-testid="text-last-updated">
                    Live · updated {formatRelative(Math.floor((now - lastUpdated) / 1000))}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={refresh}
                    disabled={isRefreshing}
                    className="h-6 px-2 text-blue-300 hover:text-blue-200 hover:bg-blue-500/10"
                    data-testid="button-refresh-alerts"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex items-center gap-2 bg-red-500/20 border border-red-500/40 rounded-full px-3 py-1.5">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  <span className="text-red-300 text-sm font-medium">{missingCount} Missing</span>
                </div>
                <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/40 rounded-full px-3 py-1.5">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 text-sm font-medium">{foundCount} Found</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="bg-slate-800 border-slate-700 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-5 w-5 text-blue-400" />
                <h3 className="font-semibold text-white">Filter Alerts</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-status-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      <SelectItem value="all" className="text-white focus:bg-slate-700 focus:text-white">All Cases</SelectItem>
                      <SelectItem value="Missing" className="text-white focus:bg-slate-700 focus:text-white">Missing</SelectItem>
                      <SelectItem value="Found" className="text-white focus:bg-slate-700 focus:text-white">Found</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">State</label>
                  <Select
                    value={selectedState}
                    onValueChange={(v) => {
                      setSelectedState(v);
                      setSelectedCity("all");
                    }}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-state-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600 max-h-72 overflow-y-auto">
                      <SelectItem value="all" className="text-white focus:bg-slate-700 focus:text-white">All States</SelectItem>
                      {indianStates.map((state) => (
                        <SelectItem key={state.code} value={state.code} className="text-white focus:bg-slate-700 focus:text-white">
                          {state.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">City</label>
                  <Select
                    value={selectedCity}
                    onValueChange={setSelectedCity}
                    disabled={!selectedState || selectedState === "all"}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-500 text-white" data-testid="select-city-filter">
                      <SelectValue placeholder={selectedState && selectedState !== "all" ? "All Cities" : "Select state first"} />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600 max-h-56 overflow-y-auto">
                      <SelectItem value="all" className="text-white focus:bg-slate-700 focus:text-white">All Cities</SelectItem>
                      {availableCities.map((city) => (
                        <SelectItem key={city} value={city} className="text-white focus:bg-slate-700 focus:text-white">
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-sm">
              Showing <strong className="text-white">{filteredAlerts.length}</strong> alert{filteredAlerts.length !== 1 ? "s" : ""}
            </p>
            {(selectedState !== "all" || selectedCity !== "all" || statusFilter !== "Missing") && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectedState("all");
                  setSelectedCity("all");
                  setStatusFilter("Missing");
                }}
                className="text-blue-400 hover:text-blue-300"
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {filteredAlerts.length === 0 ? (
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="py-16 text-center">
                <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4 opacity-50" />
                <h3 className="text-xl font-semibold text-white mb-2">No Alerts Found</h3>
                <p className="text-slate-400">
                  {selectedState !== "all" || selectedCity !== "all"
                    ? "No missing children reported in your selected area."
                    : "No alerts match your current filters."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div key={alert.id}>
                  <AlertCard alert={alert} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
