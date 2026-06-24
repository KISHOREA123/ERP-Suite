import type { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label, value, delta, icon, accent = "primary",
}: {
  label: string; value: string; delta?: number; icon: ReactNode;
  accent?: "primary" | "success" | "warning" | "danger";
}) {
  const accentClass = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-destructive/10 text-destructive",
  }[accent];
  const up = (delta ?? 0) >= 0;
  return (
    <div className="surface-1 p-4 sm:p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="card-title">{label}</div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight truncate">{value}</div>
        </div>
        <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", accentClass)}>
          {icon}
        </div>
      </div>
      {delta !== undefined && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span className={cn(
            "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-medium",
            up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
          )}>
            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {up ? "+" : ""}{delta}%
          </span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      )}
    </div>
  );
}

export function SectionCard({
  title, subtitle, action, children, className,
}: {
  title?: string; subtitle?: string; action?: ReactNode;
  children: ReactNode; className?: string;
}) {
  return (
    <div className={cn("surface-1 overflow-hidden", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
          <div className="min-w-0">
            {title && <h3 className="section-title truncate">{title}</h3>}
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: "bg-success/10 text-success",
    Approved: "bg-success/10 text-success",
    Paid: "bg-success/10 text-success",
    Fulfilled: "bg-success/10 text-success",
    "On Track": "bg-success/10 text-success",
    "In Stock": "bg-success/10 text-success",
    Preferred: "bg-primary/10 text-primary",
    Pending: "bg-warning/15 text-warning",
    "Awaiting Approval": "bg-warning/15 text-warning",
    "In Transit": "bg-info/15 text-info",
    "On Leave": "bg-info/15 text-info",
    "Low Stock": "bg-warning/15 text-warning",
    "At Risk": "bg-warning/15 text-warning",
    Delayed: "bg-destructive/10 text-destructive",
    Overdue: "bg-destructive/10 text-destructive",
    "Out of Stock": "bg-destructive/10 text-destructive",
    Review: "bg-warning/15 text-warning",
    Draft: "bg-muted text-muted-foreground",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium", map[status] || "bg-muted text-muted-foreground")}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
