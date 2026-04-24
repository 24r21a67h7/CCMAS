import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import {
  Upload,
  MapPin,
  Bell,
  Users,
  Clock,
  Globe,
  Shield,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
  Database,
} from "lucide-react";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-slate-800 to-blue-950 py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                How the Alert System Works
              </h1>
              <p className="text-slate-400 text-lg">
                Understanding our cloud-based emergency alert platform and how it helps locate missing children across India.
              </p>
            </div>
          </div>
        </section>

        {/* Step by Step */}
        <section className="py-16 bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold text-center text-white mb-12">
              Step-by-Step Process
            </h2>
            <div className="max-w-4xl mx-auto space-y-6">
              {[
                {
                  step: "1",
                  icon: Upload,
                  title: "Report Missing Child",
                  desc: "Authorized police officers or government personnel log in and submit a missing child report. This includes the child's photo, physical description, last seen location, and contact information.",
                },
                {
                  step: "2",
                  icon: MapPin,
                  title: "Location Pinpointing",
                  desc: "The system records the exact location where the child was last seen. Initially, only the district and city are alerted.",
                },
                {
                  step: "3",
                  icon: Bell,
                  title: "Instant Community Alert",
                  desc: "All registered community members in the affected area immediately receive the alert with full details, including photo and description.",
                },
                {
                  step: "4",
                  icon: Clock,
                  title: "Automatic Expansion",
                  desc: "If the child is not found within 12 hours, alerts automatically expand to neighboring states, widening the search.",
                },
                {
                  step: "5",
                  icon: Users,
                  title: "Community Response",
                  desc: "Community members stay vigilant, report sightings to police, and avoid sharing unverified information.",
                },
                {
                  step: "6",
                  icon: CheckCircle,
                  title: "Case Resolution",
                  desc: "Once found, the authorized officer updates the case status and the community is notified of the resolution.",
                },
              ].map((item, i) => (
                <Card key={i} className="bg-slate-800 border-slate-700 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      <div className="flex items-center justify-center bg-blue-600/20 p-6 md:w-40 flex-shrink-0">
                        <div className="text-center">
                          <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                            {item.step}
                          </div>
                          <item.icon className="h-7 w-7 text-blue-400 mx-auto" />
                        </div>
                      </div>
                      <div className="p-6 flex-1">
                        <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                        <p className="text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="py-16 bg-slate-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center text-white mb-12">Key System Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Shield,
                  title: "Authorized Access Only",
                  desc: "Only verified police and government personnel can file reports, preventing misuse.",
                },
                {
                  icon: Globe,
                  title: "Pan-India Coverage",
                  desc: "Covers all 28 states and 8 union territories of India.",
                },
                {
                  icon: Clock,
                  title: "Real-Time Alerts",
                  desc: "Instant notifications ensure community members are informed within seconds.",
                },
                {
                  icon: Database,
                  title: "Decentralized System",
                  desc: "No single point of failure. The system works even during partial outages.",
                },
                {
                  icon: Bell,
                  title: "Automatic Expansion",
                  desc: "After 12 hours, alerts automatically extend to neighboring states.",
                },
                {
                  icon: CheckCircle,
                  title: "Case Tracking",
                  desc: "Full lifecycle tracking from report to resolution with status updates.",
                },
              ].map((feature, i) => (
                <Card key={i} className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <feature.icon className="h-8 w-8 text-blue-400 mb-4" />
                    <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                    <p className="text-slate-400 text-sm">{feature.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Guidelines */}
        <section className="py-16 bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center text-white mb-12">Community Guidelines</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Card className="bg-slate-800 border-blue-500/30">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3 text-blue-300">What You Should Do</h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {[
                      "Stay alert and aware of your surroundings",
                      "Report sightings immediately to police (112)",
                      "Note down exact location, time, and details",
                      "Contact Child Helpline: 1098",
                      "Share official alerts through verified channels",
                      "Help authorities by being a responsible witness",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card className="bg-slate-800 border-red-500/30">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3 text-red-300">What You Should NOT Do</h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {[
                      "Do not approach suspicious individuals directly",
                      "Do not share unverified information",
                      "Do not obstruct police operations",
                      "Do not spread panic in the community",
                      "Do not contact or harass families directly",
                      "Do not share children's personal details on social media",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gradient-to-r from-blue-700 to-blue-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-white" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Stay Informed</h2>
            <p className="text-blue-100 max-w-2xl mx-auto mb-8">
              View active alerts in your area or contact local authorities to report a missing child. Only authorized personnel can submit reports.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/authorized">
                <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50 w-full sm:w-auto">
                  <Shield className="h-5 w-5 mr-2" />
                  Authorized Portal
                </Button>
              </Link>
              <Link href="/alerts">
                <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50 w-full sm:w-auto">
                  View Active Alerts
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
