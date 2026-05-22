import { ReactNode } from "react";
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
  Menu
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
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl tracking-tight">GhostHub</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 bg-white p-0">
            <div className="flex flex-col h-full py-6">
              <div className="px-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
              </div>
              <nav className="flex-1 px-4 space-y-1">
                {[...NAV_ITEMS, ...MORE_ITEMS].map((item) => (
                  <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === item.href ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0">
        <div className="h-16 flex items-center px-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
          <span className="font-bold text-xl tracking-tight">GhostHub</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
          <div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">Core</div>
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${location === item.href ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">System</div>
            <div className="space-y-1">
              {MORE_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${location === item.href ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <div className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-around px-2 pb-safe pt-1 z-10 h-16">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location === item.href ? "text-indigo-600" : "text-gray-500"}`}>
            <item.icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{item.label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}