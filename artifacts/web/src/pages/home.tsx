import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import {
  Bell,
  Shield,
  MapPin,
  Clock,
  Users,
  ArrowRight,
  AlertTriangle,
  Phone,
  Search,
  CheckCircle,
} from "lucide-react";
import { useAlertStore } from "@/lib/store";

export default function HomePage() {
  const { alerts, loadFromApi } = useAlertStore();
  useEffect(() => {
    loadFromApi();
  }, [loadFromApi]);
  const activeCases = alerts.filter((a) => a.status === "Missing");

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 py-20 md:py-28">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-700/10 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-red-500/20 border border-red-500/40 rounded-full px-3 py-1 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-red-300 text-sm font-medium">
                    {activeCases.length} Active Alert{activeCases.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                India's Child Safety
                <br />
                <span className="text-blue-400">Alert Network</span>
              </h1>
              <p className="text-slate-300 text-lg md:text-xl mb-8 max-w-2xl leading-relaxed">
                A decentralized emergency alert system connecting police, families, and communities to locate missing children across India.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/alerts">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white border-0 w-full sm:w-auto">
                    <Search className="h-5 w-5 mr-2" />
                    View Active Alerts
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/authorized">
                  <Button size="lg" variant="outline" className="border-blue-400/50 text-blue-300 hover:bg-blue-900/50 w-full sm:w-auto">
                    <Shield className="h-5 w-5 mr-2" />
                    Authorized Portal
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-400" />
                  <span>Police: <strong className="text-white">112</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-400" />
                  <span>Child Helpline: <strong className="text-white">1098</strong></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-slate-800/50 border-y border-slate-700/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "Active Alerts", value: activeCases.length, icon: AlertTriangle, color: "text-red-400" },
                { label: "Cases Resolved", value: alerts.filter((a) => a.status === "Found").length, icon: CheckCircle, color: "text-green-400" },
                { label: "States Covered", value: 36, icon: MapPin, color: "text-blue-400" },
                { label: "Response Time", value: "< 1hr", icon: Clock, color: "text-amber-400" },
              ].map((stat) => (
                <Card key={stat.label} className="bg-slate-800 border-slate-700">
                  <CardContent className="p-4 text-center">
                    <stat.icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">How It Works</h2>
              <p className="text-slate-400 max-w-2xl mx-auto">
                Our three-step process ensures rapid community response when a child goes missing.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: "1",
                  icon: Shield,
                  title: "Officer Reports",
                  description: "Authorized police officers submit a missing child report with photo, description, and last known location.",
                },
                {
                  step: "2",
                  icon: Bell,
                  title: "Alert Broadcast",
                  description: "Instant alert sent to all community members in the affected area. Expands to neighboring states after 12 hours.",
                },
                {
                  step: "3",
                  icon: Users,
                  title: "Community Responds",
                  description: "Community members receive alerts, stay vigilant, and report any sightings directly to police.",
                },
              ].map((item) => (
                <Card key={item.step} className="bg-slate-800 border-slate-700 text-center">
                  <CardContent className="p-8">
                    <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                      {item.step}
                    </div>
                    <item.icon className="h-8 w-8 text-blue-400 mx-auto mb-4" />
                    <h3 className="text-white font-bold text-lg mb-3">{item.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/how-it-works">
                <Button variant="outline" className="border-blue-400/50 text-blue-300 hover:bg-blue-900/50">
                  Learn More
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Emergency CTA */}
        <section className="py-16 bg-gradient-to-r from-blue-700 to-blue-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Bell className="h-12 w-12 mx-auto mb-4 text-white" />
            <h2 className="text-3xl font-bold text-white mb-4">Every Second Counts</h2>
            <p className="text-blue-100 max-w-2xl mx-auto mb-8">
              If a child is missing, report immediately. The faster the community is alerted, the higher the chances of a safe recovery.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/alerts">
                <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
                  <Search className="h-5 w-5 mr-2" />
                  View Active Alerts
                </Button>
              </Link>
              <div className="flex items-center gap-6 text-sm text-blue-100">
                <span className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Police: <strong className="text-white ml-1">112</strong>
                </span>
                <span className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Child Helpline: <strong className="text-white ml-1">1098</strong>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
