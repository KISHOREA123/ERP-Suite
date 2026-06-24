"use client";

import { useEffect, useState, useCallback, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Wallet, Users, Banknote, Truck, Boxes, FolderKanban,
  BarChart3, Sparkles, FileText, Bell, ShieldCheck, Settings, Search,
  Sun, Moon, ChevronDown, ChevronsLeft, ChevronsRight, Menu, X,
  Building2, Globe2, LogOut, UserCircle, HelpCircle, Plus,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useERPStore } from "@/lib/store";
import { toast } from "sonner";

type NavItem = { label: string; to: string; icon: any; badge?: string };
type NavGroup = { label: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", to: "/", icon: LayoutDashboard },
      { label: "AI Forecasting", to: "/ai-forecasting", icon: Sparkles, badge: "AI" },
      { label: "Business Intelligence", to: "/bi", icon: BarChart3 },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Finance", to: "/finance", icon: Wallet },
      { label: "HR", to: "/hr", icon: Users },
      { label: "Payroll", to: "/payroll", icon: Banknote },
      { label: "Supply Chain", to: "/supply-chain", icon: Truck },
      { label: "Inventory", to: "/inventory", icon: Boxes },
      { label: "Projects", to: "/projects", icon: FolderKanban },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Reports", to: "/reports", icon: FileText },
      { label: "Notifications", to: "/notifications", icon: Bell, badge: "4" },
      { label: "Audit Logs", to: "/audit-logs", icon: ShieldCheck },
      { label: "Administration", to: "/admin", icon: Settings },
    ],
  },
];

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: {
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  mobileOpen: boolean; setMobileOpen: (v: boolean) => void;
}) {
  const path = usePathname() || "/";
  const [filter, setFilter] = useState("");

  const isActive = (to: string) => to === "/" ? path === "/" : path.startsWith(to);
  const filtered = NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.label.toLowerCase().includes(filter.toLowerCase())),
  })).filter((g) => g.items.length);

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-200",
          collapsed ? "w-[72px]" : "w-[260px]",
          "lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-16 items-center gap-2.5 px-4 border-b border-sidebar-border">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg gradient-primary text-primary-foreground font-bold">
            A
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">Amdox ERP</div>
              <div className="text-[10px] text-sidebar-foreground/60 truncate">Powered by Intelligence</div>
            </div>
          )}
          <button
            className="ml-auto p-1 rounded hover:bg-sidebar-accent lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!collapsed && (
          <div className="px-3 pt-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-sidebar-foreground/50" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search modules..."
                className="w-full rounded-md bg-sidebar-accent/60 border border-sidebar-border pl-8 pr-2 py-1.5 text-xs text-sidebar-foreground placeholder:text-sidebar-foreground/50 focus:outline-none focus:ring-1 focus:ring-sidebar-ring"
              />
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-5">
          {filtered.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider uppercase text-sidebar-foreground/50">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      href={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors relative",
                        active
                          ? "bg-sidebar-primary/15 text-white font-medium"
                          : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-white",
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-sidebar-primary" />
                      )}
                      <Icon className={cn("h-4 w-4 shrink-0", active && "text-sidebar-primary")} />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1">{item.label}</span>
                          {item.badge && (
                            <span className={cn(
                              "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                              item.badge === "AI"
                                ? "bg-sidebar-primary/20 text-sidebar-primary"
                                : "bg-destructive/20 text-destructive"
                            )}>{item.badge}</span>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

function TopHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const theme = useERPStore((s) => s.theme);
  const toggleTheme = useERPStore((s) => s.toggleTheme);
  const activeCompany = useERPStore((s) => s.activeCompany);
  const setCompany = useERPStore((s) => s.setCompany);
  const activeRegion = useERPStore((s) => s.activeRegion);
  const setRegion = useERPStore((s) => s.setRegion);
  const userProfile = useERPStore((s) => s.userProfile);
  const unreadCount = useERPStore((s) => s.unreadNotificationsCount);
  const [searchValue, setSearchValue] = useState("");
  const [companies, setCompanies] = useState(["Cygnus Manufacturing", "Vega Retail Group", "Polaris Hospitality"]);
  const [addCompanyOpen, setAddCompanyOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState("");

  const handleSignOut = useCallback(() => {
    document.cookie = "erp_session=;path=/;max-age=0";
    toast.success("Signed out successfully");
    router.push("/login");
  }, [router]);

  const handleSearch = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchValue.trim()) {
      const q = searchValue.toLowerCase();
      const routes: Record<string, string> = {
        invoice: "/finance", bill: "/finance", ledger: "/finance", finance: "/finance",
        employee: "/hr", leave: "/hr", attendance: "/hr", hr: "/hr",
        vendor: "/supply-chain", po: "/supply-chain", supply: "/supply-chain",
        inventory: "/inventory", sku: "/inventory", stock: "/inventory",
        project: "/projects", task: "/projects", kanban: "/projects",
        payroll: "/payroll", salary: "/payroll",
        report: "/reports", audit: "/audit-logs", notification: "/notifications",
        admin: "/admin", setting: "/admin", user: "/admin",
        forecast: "/ai-forecasting", ai: "/ai-forecasting",
        bi: "/bi", dashboard: "/",
      };
      const match = Object.entries(routes).find(([key]) => q.includes(key));
      if (match) {
        router.push(match[1]);
        setSearchValue("");
        toast.success(`Navigating to ${match[1]}`);
      } else {
        toast("No results found. Try: invoice, employee, vendor, project...");
      }
    }
  }, [searchValue, router]);

  // Synchronize layout theme class on mount
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 sm:gap-3 border-b border-border bg-background/80 backdrop-blur-lg px-3 sm:px-6">
      <button className="lg:hidden p-2 -ml-1 rounded-md hover:bg-accent" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md border border-border hover:bg-accent transition-colors text-sm cursor-pointer">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-medium">{activeCompany}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Switch company</DropdownMenuLabel>
          {companies.map((c) => (
            <DropdownMenuItem key={c} onClick={() => setCompany(c)}>{c}</DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setAddCompanyOpen(true); }}><Plus className="h-4 w-4 mr-2" />Add company</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex-1 max-w-xl mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices, employees, vendors, SKUs..."
            className="pl-9 pr-16 h-9 bg-muted/50 border-transparent focus-visible:bg-background"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearch}
          />
          <kbd className="hidden md:inline-flex absolute right-2.5 top-1.5 items-center px-1.5 h-5 text-[10px] font-medium bg-muted border border-border rounded">⌘K</kbd>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-accent text-sm cursor-pointer">
            <Globe2 className="h-4 w-4 text-muted-foreground" />
            <span className="hidden lg:inline">{activeRegion}</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Tenant region</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setRegion("US-East")}>US-East (Production)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setRegion("EU-West")}>EU-West (Production)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setRegion("APAC")}>APAC (Production)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setRegion("Sandbox")}>Sandbox</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </Button>

      <Link href="/notifications" className="relative p-2 rounded-md hover:bg-accent">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
        )}
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-md hover:bg-accent cursor-pointer">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">{userProfile.avatar}</AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left leading-tight">
              <div className="text-xs font-medium">{userProfile.name}</div>
              <div className="text-[10px] text-muted-foreground">{userProfile.role}</div>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => toast.info("Profile settings are managed inside Administration tab")}><UserCircle className="h-4 w-4 mr-2" />Profile</DropdownMenuItem>
          <DropdownMenuItem onClick={() => { router.push("/admin"); toast.success("Opening Admin Settings"); }}><Settings className="h-4 w-4 mr-2" />Settings</DropdownMenuItem>
          <DropdownMenuItem onClick={() => toast.success("Support ticket created. Our team will contact you soon.")}><HelpCircle className="h-4 w-4 mr-2" />Help & Support</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive" onClick={handleSignOut}><LogOut className="h-4 w-4 mr-2" />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={addCompanyOpen} onOpenChange={setAddCompanyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <Label htmlFor="newCompanyInput">Company Name</Label>
            <Input
              id="newCompanyInput"
              placeholder="e.g. Sirius Logistics"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
            />
            <Button
              className="w-full mt-2"
              onClick={() => {
                if (newCompanyName.trim()) {
                  setCompanies([...companies, newCompanyName.trim()]);
                  setCompany(newCompanyName.trim());
                  toast.success(`Company "${newCompanyName}" added successfully!`);
                  setNewCompanyName("");
                  setAddCompanyOpen(false);
                } else {
                  toast.error("Please enter a company name");
                }
              }}
            >
              Add Company
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const collapsed = useERPStore((s) => s.sidebarCollapsed);
  const setCollapsed = useERPStore((s) => s.setSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div
        className={cn(
          "flex flex-col min-h-screen transition-[padding] duration-200",
          collapsed ? "lg:pl-[72px]" : "lg:pl-[260px]",
        )}
      >
        <TopHeader onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 py-5 sm:py-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, breadcrumbs, actions }: {
  title: string; subtitle?: string;
  breadcrumbs?: { label: string; to?: string }[];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:flex-wrap sm:justify-between">
      <div className="min-w-0">
        {breadcrumbs && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {b.to ? <Link href={b.to} className="hover:text-foreground">{b.label}</Link> : <span>{b.label}</span>}
                {i < breadcrumbs.length - 1 && <span>/</span>}
              </span>
            ))}
          </div>
        )}
        <h1 className="page-title truncate">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
