import { Bell, Phone, Mail } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-700 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-blue-500/20 p-1.5 rounded-lg border border-blue-400/30">
                <Bell className="h-5 w-5 text-blue-400" />
              </div>
              <span className="text-white font-bold">MissingAlert</span>
            </div>
            <p className="text-slate-400 text-sm">
              India's decentralized child safety network. Connecting communities to bring missing children home.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Emergency Numbers</h4>
            <div className="space-y-2">
              {[
                { label: "Police Emergency", number: "112" },
                { label: "Child Helpline", number: "1098" },
                { label: "Women Helpline", number: "181" },
                { label: "Ambulance", number: "108" },
              ].map((item) => (
                <div key={item.number} className="flex items-center gap-2 text-sm">
                  <Phone className="h-3.5 w-3.5 text-blue-400" />
                  <span className="text-slate-400">{item.label}:</span>
                  <a href={`tel:${item.number}`} className="text-blue-400 font-bold hover:text-blue-300">
                    {item.number}
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <div className="space-y-2">
              {[
                { href: "/", label: "Home" },
                { href: "/alerts", label: "Active Alerts" },
                { href: "/how-it-works", label: "How It Works" },
                { href: "/authorized", label: "Authorized Portal" },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="block text-sm text-slate-400 hover:text-slate-200 transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs">
            © 2024 MissingAlert India. All rights reserved.
          </p>
          <p className="text-slate-500 text-xs text-center">
            If you have information about a missing child, contact police immediately: <strong className="text-blue-400">112</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
