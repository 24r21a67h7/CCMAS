import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuthorizedAuth, type PendingRegistration } from "@/lib/auth-store";
import { useAlertStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ReportForm } from "@/components/report-form";
import { ModifyReport } from "@/components/modify-report";
import { HqReviewPanel } from "@/components/hq-review-panel";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  Shield,
  MapPin,
  Phone,
  Clock,
  TrendingUp,
  Plus,
  ArrowLeft,
  FileText,
  Home,
  LogOut,
  CheckCircle,
  Edit,
  BarChart2,
  Users,
  ShieldCheck,
} from "lucide-react";

function LoginScreen() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Registration form state
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regPosition, setRegPosition] = useState("");
  const [regStation, setRegStation] = useState("");
  const [regBadge, setRegBadge] = useState("");
  const [regError, setRegError] = useState("");
  const [regPendingSuccess, setRegPendingSuccess] = useState(false);

  const { login, register } = useAuthorizedAuth();

  const handleLogin = () => {
    setLoginError("");
    const uname = username.trim().toLowerCase();
    const { pendingRegistrations } = useAuthorizedAuth.getState();
    if (pendingRegistrations[uname]) {
      setLoginError("Your registration is pending HQ approval. You will be able to log in once approved.");
      return;
    }
    if (!login(username, password)) {
      setLoginError("Invalid credentials");
      return;
    }
  };

  const handleRegister = () => {
    setRegError("");
    if (regPassword !== regConfirm) {
      setRegError("Passwords do not match");
      return;
    }
    const result = register({
      username: regUsername,
      password: regPassword,
      position: regPosition,
      station: regStation,
      badgeNumber: regBadge,
    });
    if (!result.ok) {
      setRegError(result.error || "Registration failed");
    } else if (result.pending) {
      setRegPendingSuccess(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 flex flex-col">
      <div className="bg-slate-800/90 border-b border-blue-400/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-100 transition-colors font-medium">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-base font-semibold">Back to Home</span>
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-800 border-blue-400/50 shadow-2xl shadow-blue-500/10">
          <CardHeader className="text-center space-y-3">
            <div className="flex justify-center mb-4">
              <div className="bg-blue-500/30 p-4 rounded-xl border border-blue-400/40">
                <Shield className="w-10 h-10 text-blue-300" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-white">Authorized Portal</CardTitle>
            <CardDescription className="text-slate-300 text-base font-medium">
              Police &amp; Government Personnel Only
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Alert className="bg-amber-500/20 border-amber-400/50">
              <AlertTriangle className="h-5 w-5 text-amber-300" />
              <AlertDescription className="text-base text-amber-100 font-medium">
                Only authorized police and government officials can access this area.
              </AlertDescription>
            </Alert>

            <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "register")} className="w-full">
              <TabsList className="grid grid-cols-2 w-full bg-slate-700/60">
                <TabsTrigger value="login" data-testid="tab-login" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Login
                </TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Create Police Login
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-5 pt-5">
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-slate-200">Username</Label>
                  <Input
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-12"
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    data-testid="input-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-slate-200">Password</Label>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-12"
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    data-testid="input-password"
                  />
                </div>
                {loginError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{loginError}</AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={handleLogin}
                  className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700 text-white border-0"
                  data-testid="button-login"
                >
                  <Shield className="w-5 h-5 mr-2" />
                  Login to Authorized Portal
                </Button>

                <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600/50 space-y-3">
                  <div>
                    <p className="text-amber-300 text-sm font-medium mb-1">Headquarters (approves photos & reports):</p>
                    <div className="space-y-1 text-sm">
                      <p className="text-slate-300">
                        <span className="text-amber-200 font-medium">hq_admin</span> / hq@2024
                      </p>
                      <p className="text-slate-300">
                        <span className="text-amber-200 font-medium">hq_reviewer</span> / review@2024
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-slate-600 pt-3">
                    <p className="text-blue-300 text-sm font-medium mb-1">Police / Officer (files reports):</p>
                    <div className="space-y-1 text-sm">
                      <p className="text-slate-300">
                        <span className="text-blue-300 font-medium">officer_sharma</span> / sharma@123
                      </p>
                      <p className="text-slate-300">
                        <span className="text-blue-300 font-medium">cwc_admin</span> / cwc@2024
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="register" className="space-y-4 pt-5">
                {regPendingSuccess ? (
                  <div className="text-center py-6 space-y-3">
                    <div className="flex justify-center">
                      <div className="bg-amber-500/20 p-4 rounded-xl border border-amber-400/40">
                        <Clock className="w-10 h-10 text-amber-300" />
                      </div>
                    </div>
                    <h3 className="text-white font-bold text-lg">Registration Submitted</h3>
                    <p className="text-slate-300 text-sm">
                      Your station registration request has been sent to Headquarters for review.
                      Once approved by HQ, you will be able to log in with your credentials.
                    </p>
                    <p className="text-amber-300 text-xs font-medium">
                      Username: <span className="text-white">{regUsername}</span>
                    </p>
                    <Button variant="outline" size="sm" className="border-slate-500 text-slate-300" onClick={() => { setRegPendingSuccess(false); setMode("login"); }}>
                      Back to Login
                    </Button>
                  </div>
                ) : (
                <>
                <p className="text-xs text-slate-400">
                  Register your police station. Your request will be reviewed by Headquarters before you can log in.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-slate-200">Username</Label>
                    <Input
                      placeholder="e.g. officer_kumar"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                      data-testid="input-register-username"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-slate-200">Password</Label>
                      <Input
                        type="password"
                        placeholder="Min. 6 characters"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                        data-testid="input-register-password"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-slate-200">Confirm</Label>
                      <Input
                        type="password"
                        placeholder="Repeat password"
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                        data-testid="input-register-confirm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-slate-200">Position / Rank</Label>
                    <Input
                      placeholder="e.g. Sub-Inspector, Constable, CWC Officer"
                      value={regPosition}
                      onChange={(e) => setRegPosition(e.target.value)}
                      className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                      data-testid="input-register-position"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-slate-200">Station / Department</Label>
                    <Input
                      placeholder="e.g. Hyderabad Central PS"
                      value={regStation}
                      onChange={(e) => setRegStation(e.target.value)}
                      className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                      data-testid="input-register-station"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-slate-200">Badge Number</Label>
                    <Input
                      placeholder="e.g. HYD-1234"
                      value={regBadge}
                      onChange={(e) => setRegBadge(e.target.value)}
                      className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400 h-11"
                      data-testid="input-register-badge"
                    />
                  </div>
                </div>
                {regError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{regError}</AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={handleRegister}
                  className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700 text-white border-0"
                  data-testid="button-register"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Submit for HQ Approval
                </Button>
                </>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PendingRegistrationsPanel() {
  const { pendingRegistrations, approveRegistration, rejectRegistration } = useAuthorizedAuth();
  const pending = Object.values(pendingRegistrations);

  if (pending.length === 0) {
    return (
      <Card className="bg-slate-800/90 border-green-500/30 mb-6">
        <CardContent className="py-10 text-center">
          <CheckCircle className="h-12 w-12 mx-auto text-green-500/50 mb-2" />
          <p className="text-slate-400 text-sm">No pending station registrations.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-800/90 border-amber-500/30 mb-6">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/20 p-2 rounded-lg">
            <Users className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <CardTitle className="text-white text-base font-bold">Pending Station Registrations</CardTitle>
            <p className="text-slate-400 text-xs mt-0.5">{pending.length} awaiting HQ approval</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 px-5 pb-4 space-y-3">
        {pending.map((p: PendingRegistration) => (
          <div key={p.username} className="rounded-lg border border-amber-500/30 bg-slate-700/40 p-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="space-y-0.5">
                <p className="text-white font-semibold">{p.username}</p>
                <p className="text-slate-300 text-sm">{p.position} &mdash; {p.station}</p>
                <p className="text-slate-400 text-xs">Badge: {p.badgeNumber}</p>
                <p className="text-slate-500 text-xs">Submitted: {new Date(p.submittedAt).toLocaleString("en-IN")}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => approveRegistration(p.username)}
                >
                  <CheckCircle className="h-4 w-4 mr-1.5" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500/60 text-red-300 hover:bg-red-500/10"
                  onClick={() => rejectRegistration(p.username)}
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function DashboardScreen() {
  const { user, logout, pendingRegistrations } = useAuthorizedAuth();
  const { alerts, loadFromApi } = useAlertStore();
  const isHq = user?.role === "hq";
  const pendingCount = Object.keys(pendingRegistrations).length;
  const [activeTab, setActiveTab] = useState(isHq ? "review" : "overview");

  useEffect(() => {
    loadFromApi();
  }, []);

  useEffect(() => {
    const id = setInterval(() => loadFromApi(), 15000);
    return () => clearInterval(id);
  }, [loadFromApi]);

  const activeCases = alerts.filter((a) => a.status === "Missing");
  const resolvedCases = alerts.filter((a) => a.status === "Found");
  const closedCases = alerts.filter((a) => a.status === "Closed");

  // Chart data
  const statusData = [
    { name: "Missing", value: activeCases.length, color: "#ef4444" },
    { name: "Found", value: resolvedCases.length, color: "#22c55e" },
    { name: "Closed", value: closedCases.length, color: "#64748b" },
  ];

  const stateData = (() => {
    const stateCounts: Record<string, number> = {};
    alerts.forEach((a) => {
      stateCounts[a.lastSeenState] = (stateCounts[a.lastSeenState] || 0) + 1;
    });
    return Object.entries(stateCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  })();

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top bar */}
      <div className="bg-slate-800 border-b border-blue-400/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
                <Home className="w-5 h-5" />
              </Link>
              <div className="h-5 w-px bg-slate-600" />
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <span className="text-white font-semibold">Authorized Portal</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-white text-sm font-medium">{user?.username}</p>
                <p className="text-blue-300 text-xs">{user?.position} · {user?.badgeNumber}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-slate-400 hover:text-red-400 hover:bg-red-900/20"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">
            Welcome, {user?.position}
          </h1>
          <p className="text-slate-400 mt-1">
            Station: {user?.station} · Badge: {user?.badgeNumber}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Active Cases", value: activeCases.length, icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
            { label: "Cases Found", value: resolvedCases.length, icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
            { label: "Total Cases", value: alerts.length, icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
            { label: "States Covered", value: new Set(alerts.map((a) => a.lastSeenStateCode)).size, icon: MapPin, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/30" },
          ].map((stat) => (
            <Card key={stat.label} className={`${stat.bg} border`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                  <div>
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-slate-400">{stat.label}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700 flex-wrap h-auto gap-1">
            {isHq && (
              <TabsTrigger value="review" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-400">
                <ShieldCheck className="h-4 w-4 mr-1.5" />
                HQ Review Queue
              </TabsTrigger>
            )}
            {isHq && (
              <TabsTrigger value="stations" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white text-slate-400 relative">
                <Users className="h-4 w-4 mr-1.5" />
                Pending Stations
                {pendingCount > 0 && (
                  <span className="ml-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {pendingCount}
                  </span>
                )}
              </TabsTrigger>
            )}
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400">
              <BarChart2 className="h-4 w-4 mr-1.5" />
              Overview
            </TabsTrigger>
            {!isHq && (
              <TabsTrigger value="file-report" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400">
                <Plus className="h-4 w-4 mr-1.5" />
                File Report
              </TabsTrigger>
            )}
            {!isHq && (
              <TabsTrigger value="modify-report" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400">
                <Edit className="h-4 w-4 mr-1.5" />
                Modify Report
              </TabsTrigger>
            )}
          </TabsList>

          {/* HQ Review Tab */}
          {isHq && (
            <TabsContent value="review">
              <HqReviewPanel />
            </TabsContent>
          )}

          {/* HQ Pending Stations Tab */}
          {isHq && (
            <TabsContent value="stations">
              <PendingRegistrationsPanel />
            </TabsContent>
          )}

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                    Case Status Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData.filter((d) => d.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          dataKey="value"
                          paddingAngle={2}
                          label={({ name, value, percent }) =>
                            percent && percent > 0.06 ? `${name}: ${value}` : ""
                          }
                          labelLine={true}
                        >
                          {statusData.filter((d) => d.value > 0).map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", color: "#fff" }} />
                        <Legend
                          verticalAlign="bottom"
                          height={28}
                          formatter={(value) => {
                            const item = statusData.find((d) => d.name === value);
                            return (
                              <span className="text-slate-300 text-sm">
                                {value} ({item?.value ?? 0})
                              </span>
                            );
                          }}
                          payload={statusData.map((d) => ({ value: d.name, type: "circle", color: d.color, id: d.name }))}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-400" />
                    Cases by State
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <div style={{ width: Math.max(stateData.length * 90, 300), height: 240 }}>
                      <BarChart
                        width={Math.max(stateData.length * 90, 300)}
                        height={240}
                        data={stateData}
                        margin={{ top: 5, right: 20, left: -10, bottom: 60 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                          angle={-35}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", color: "#fff" }}
                          cursor={{ fill: "rgba(59,130,246,0.1)" }}
                        />
                        <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Cases */}
            <Card className="bg-slate-800 border-slate-700 mt-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-400" />
                  Recent Active Cases
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeCases.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-3 opacity-50" />
                    <p className="text-slate-400">No active cases</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeCases.slice(0, 5).map((c) => (
                      <div key={c.id} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg border border-slate-600/50" data-testid={`row-case-${c.id}`}>
                        {c.photo && (
                          <img src={c.photo} alt={c.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-blue-400/30" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold">{c.name}</p>
                          <p className="text-slate-400 text-sm">{c.age} years · {c.lastSeenCity}, {c.lastSeenState}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {c.aiReviewStatus === "Pending" && (
                            <Badge
                              className="bg-amber-500/20 text-amber-200 border-amber-400/50 text-xs"
                              title={c.aiReviewNotes || "Photo not AI-verified — manual review needed"}
                              data-testid={`badge-pending-review-${c.id}`}
                            >
                              Awaiting manual review
                            </Badge>
                          )}
                          <Badge className="bg-red-500/20 text-red-300 border-red-400/50 text-xs">
                            {c.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* File Report Tab */}
          <TabsContent value="file-report">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Plus className="h-5 w-5 text-blue-400" />
                  File a New Missing Child Report
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Submit an official missing child alert. This will be immediately broadcast to community members in the selected area.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ReportForm />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Modify Report Tab */}
          <TabsContent value="modify-report">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Edit className="h-5 w-5 text-blue-400" />
                  Modify Existing Reports
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Update case details, change status, or add resolution notes. All changes are reflected immediately.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ModifyReport />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function AuthorizedPage() {
  const { user } = useAuthorizedAuth();
  return user ? <DashboardScreen /> : <LoginScreen />;
}
