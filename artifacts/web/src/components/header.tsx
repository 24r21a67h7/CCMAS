import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Bell, BellRing, Menu, X, AlertTriangle, MapPin, LogIn } from "lucide-react";
import { useNotifications } from "@/components/notifications-provider";
import { UserButton, useAuth } from "@clerk/clerk-react";

function CitizenAuthArea() {
  let isSignedIn = false;
  let isLoaded = false;
  try {
    const auth = useAuth();
    isSignedIn = auth.isSignedIn ?? false;
    isLoaded = auth.isLoaded;
  } catch {
    return null;
  }
  if (!isLoaded) return null;
  if (isSignedIn) {
    return <UserButton afterSignOutUrl="/" />;
  }
  return (
    <Link href="/sign-in">
      <Button
        size="sm"
        variant="outline"
        className="border-slate-500/60 text-slate-300 hover:text-white hover:bg-slate-700"
        data-testid="button-citizen-sign-in"
      >
        <LogIn className="h-4 w-4 mr-1.5" />
        Citizen Sign In
      </Button>
    </Link>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();
  const { subscription, openSubscribe, unread, markRead } = useNotifications();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/alerts", label: "Active Alerts" },
    { href: "/how-it-works", label: "How It Works" },
  ];

  return (
    <header className="bg-slate-900 border-b border-blue-500/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-400/30">
                <Bell className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <span className="text-white font-bold text-lg leading-tight block">MissingAlert</span>
                <span className="text-blue-400 text-xs font-medium">India Child Safety Network</span>
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location === link.href
                    ? "bg-blue-500/20 text-blue-300"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              <span>Child Helpline: <strong className="text-white">1098</strong></span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => { markRead(); openSubscribe(); }}
              className="relative border-blue-500/40 text-blue-200 hover:bg-blue-500/10 hover:text-blue-100"
              data-testid="button-subscribe-alerts"
            >
              {subscription ? <BellRing className="h-4 w-4 mr-1.5 text-blue-300" /> : <Bell className="h-4 w-4 mr-1.5" />}
              {subscription ? (
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{subscription.city}</span>
              ) : (
                "Get Local Alerts"
              )}
              {unread > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Button>
            <CitizenAuthArea />
            <Link href="/authorized">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white border-0">
                <Shield className="h-4 w-4 mr-1.5" />
                Authorized Portal
              </Button>
            </Link>
          </div>

          <button
            className="md:hidden text-slate-300 hover:text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-slate-700">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/authorized"
              className="flex items-center gap-2 px-4 py-2 mt-2 text-sm text-blue-300 hover:text-blue-200"
              onClick={() => setMobileOpen(false)}
            >
              <Shield className="h-4 w-4" />
              Authorized Portal
            </Link>
            <button
              onClick={() => { setMobileOpen(false); markRead(); openSubscribe(); }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-blue-300 hover:text-blue-200 w-full text-left"
            >
              {subscription ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              {subscription ? `Alerts: ${subscription.city}` : "Get Local Alerts"}
              {unread > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">{unread > 9 ? "9+" : unread}</span>
              )}
            </button>
            <div className="px-4 py-2 text-xs text-slate-400">
              Child Helpline: <strong className="text-white">1098</strong>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
