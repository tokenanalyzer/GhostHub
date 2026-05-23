import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Wrench,
  GitMerge,
  Rocket,
  Settings,
  Database,
  Activity,
  Info,
  HelpCircle,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patch", label: "Phantom Patch", icon: Wrench },
  { href: "/diff", label: "Spectral Diff", icon: GitMerge },
  { href: "/release", label: "Anchor Lock", icon: Rocket },
];

const MORE_ITEMS = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/memory", label: "Memory", icon: Database },
  { href: "/health", label: "Health", icon: Activity },
  { href: "/about", label: "About", icon: Info },
  { href: "/help", label: "Help", icon: HelpCircle },
];

function Logo({ className = "h-8 w-auto" }: { className?: string }) {
  const [imgError, setImgError] = useState(false);
  if (!imgError) {
    return (
      <img
        src="/assets/branding/logo.PNG"
        alt="GhostHub"
        className={className}
        style={{ objectFit: "contain" }}
        onError={() => setImgError(true)}
        data-testid="img-logo"
      />
    );
  }
  return (
    <span className="font-bold text-xl tracking-tight" data-testid="text-logo-fallback">
      GhostHub
    </span>
  );
}

function NavLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof LayoutDashboard; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
        active
          ? "bg-indigo-50 text-indigo-700 font-semibold"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
      data-testid={`link-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {label}
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">

      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-2.5 text-white">
          <Logo className="h-7 w-auto brightness-0 invert" />
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              data-testid="button-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 bg-white p-0">
            <div className="flex flex-col h-full py-6">
              <div className="px-6 mb-6 flex items-center gap-2">
                <Logo className="h-7 w-auto" />
              </div>
              <nav className="flex-1 px-4 space-y-1">
                {[...NAV_ITEMS, ...MORE_ITEMS].map((item) => (
                  <NavLink key={item.href} {...item} active={location === item.href} />
                ))}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-gray-100 h-screen sticky top-0 shadow-sm">
        <div className="h-14 flex items-center px-5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
          <Logo className="h-7 w-auto brightness-0 invert" />
        </div>

        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
          <div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2 px-3">Core</div>
            <div className="space-y-0.5">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.href} {...item} active={location === item.href} />
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2 px-3">System</div>
            <div className="space-y-0.5">
              {MORE_ITEMS.map((item) => (
                <NavLink key={item.href} {...item} active={location === item.href} />
              ))}
            </div>
          </div>
        </nav>

        <div className="px-5 py-4 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center">GhostHub v1.0.0</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-around px-1 pt-1 pb-2 z-10 h-16">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 ${
              location === item.href ? "text-indigo-600" : "text-gray-400"
            }`}
            data-testid={`link-mobile-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-[9px] font-medium leading-none">{item.label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
