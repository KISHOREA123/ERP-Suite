"use client";

import Link from "next/link";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from "recharts";
import {
  DollarSign, TrendingUp, Users, FolderKanban, Boxes, ClipboardCheck,
  FileText, Banknote, Sparkles, ArrowRight, AlertTriangle, CheckCircle2,
  Info, Bell, Plus, Download,
} from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useDashboardKpis, useProjects } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import {
  revenueTrend, expenseBreakdown, inventoryAnalytics,
  activities, aiInsights, fmtCurrency,
} from "@/lib/mock-data";
import { toast } from "sonner";

const CHART_COLORS = ["hsl(217 91% 60%)", "hsl(142 71% 45%)", "hsl(38 92% 50%)", "hsl(0 84% 60%)", "hsl(280 65% 60%)"];

export default function Dashboard() {
  const { data: kpis } = useDashboardKpis();
  const { data: projectsList = [] } = useProjects();

  const handleExport = () => {
    if (!kpis) return;
    downloadCSV("dashboard_kpis.csv",
      ["Metric", "Value", "Change %"],
      [
        ["Revenue", String(kpis.revenue?.value || 0), String(kpis.revenue?.delta || 0)],
        ["Profit", String(kpis.profit?.value || 0), String(kpis.profit?.delta || 0)],
        ["Employees", String(kpis.employees?.value || 0), String(kpis.employees?.delta || 0)],
        ["Projects", String(kpis.projects?.value || 0), String(kpis.projects?.delta || 0)],
      ]
    );
    toast.success("Dashboard KPIs exported as CSV");
  };

  return (
    <div>
      <PageHeader
        title="Executive Dashboard"
        subtitle="Welcome back, Ethan. Here's what's happening across Cygnus Manufacturing today."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-1.5" />Export</Button>
            <Link href="/reports"><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />New report</Button></Link>
          </>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <KpiCard label="Revenue" value={fmtCurrency(kpis?.revenue?.value || 4_280_500)} delta={kpis?.revenue?.delta ?? 12.4} icon={<DollarSign className="h-4 w-4" />} />
        <KpiCard label="Profit" value={fmtCurrency(kpis?.profit?.value || 1_124_300)} delta={kpis?.profit?.delta ?? 8.2} icon={<TrendingUp className="h-4 w-4" />} accent="success" />
        <KpiCard label="Employees" value={(kpis?.employees?.value || 1284).toLocaleString()} delta={kpis?.employees?.delta ?? 2.1} icon={<Users className="h-4 w-4" />} />
        <KpiCard label="Active Projects" value={String(kpis?.projects?.value || 47)} delta={kpis?.projects?.delta ?? 5} icon={<FolderKanban className="h-4 w-4" />} />
        <KpiCard label="Inventory Value" value={fmtCurrency(kpis?.inventory?.value || 2_140_900)} delta={kpis?.inventory?.delta ?? -1.4} icon={<Boxes className="h-4 w-4" />} accent="warning" />
        <KpiCard label="Pending Approvals" value={String(kpis?.approvals?.value || 12)} delta={0} icon={<ClipboardCheck className="h-4 w-4" />} accent="warning" />
        <KpiCard label="Open Invoices" value={String(kpis?.invoices?.value || 34)} delta={kpis?.invoices?.delta ?? -3.2} icon={<FileText className="h-4 w-4" />} />
        <KpiCard label="Payroll Cost" value={fmtCurrency(kpis?.payroll?.value || 612_400)} delta={kpis?.payroll?.delta ?? 1.1} icon={<Banknote className="h-4 w-4" />} accent="danger" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <SectionCard
          title="Revenue & Expense Trend"
          subtitle="Last 12 months · USD thousands"
          action={<Link href="/finance"><Button variant="ghost" size="sm" className="text-xs">View report <ArrowRight className="h-3 w-3 ml-1" /></Button></Link>}
          className="lg:col-span-2"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ left: -10, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS[0]} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS[3]} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={CHART_COLORS[3]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" className="dark:opacity-20" vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 11 }} stroke="hsl(220 9% 46%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(220 9% 46%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(220 13% 91%)", fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS[0]} strokeWidth={2} fill="url(#rev)" />
                <Area type="monotone" dataKey="expense" stroke={CHART_COLORS[3]} strokeWidth={2} fill="url(#exp)" />
                <Line type="monotone" dataKey="forecast" stroke={CHART_COLORS[4]} strokeDasharray="4 4" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Expense Breakdown" subtitle="By category">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {expenseBreakdown.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(220 13% 91%)", fontSize: 12 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Second row */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <SectionCard title="Inventory Movement" subtitle="Inbound vs outbound (last 6 weeks)" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryAnalytics} margin={{ left: -10, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" className="dark:opacity-20" vertical={false} />
                <XAxis dataKey="w" tick={{ fontSize: 11 }} stroke="hsl(220 9% 46%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(220 9% 46%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(220 13% 91%)", fontSize: 12 }} />
                <Bar dataKey="inbound" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="outbound" fill={CHART_COLORS[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="AI Insights" subtitle="Generated 2 minutes ago" action={<Sparkles className="h-4 w-4 text-primary" />}>
          <div className="space-y-3">
            {aiInsights.slice(0, 3).map((ins, i) => {
              const Icon = ins.tone === "warning" ? AlertTriangle : ins.tone === "success" ? CheckCircle2 : ins.tone === "danger" ? AlertTriangle : Info;
              const color = { warning: "text-warning bg-warning/10", success: "text-success bg-success/10", danger: "text-destructive bg-destructive/10", info: "text-info bg-info/10" }[ins.tone];
              return (
                <div key={i} className="flex gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium leading-tight">{ins.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{ins.body}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Third row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <SectionCard title="Active Projects" subtitle="Progress and budget health" className="lg:col-span-2">
          <div className="space-y-4">
            {(projectsList.length > 0 ? projectsList : []).slice(0, 5).map((p: any) => (
              <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:flex sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-muted-foreground font-mono">{p.id}</span>
                    <StatusPill status={p.status} />
                  </div>
                  <div className="text-sm font-medium truncate">{p.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Lead: {p.lead} · Budget {fmtCurrency(p.budget)}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={p.progress} className="h-1.5 flex-1" />
                    <span className="text-xs font-medium tabular-nums w-8 text-right">{p.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Recent Activity" action={<Bell className="h-4 w-4 text-muted-foreground" />}>
          <div className="space-y-3">
            {activities.map((a, i) => (
              <div key={i} className="flex gap-3">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="text-[10px] bg-accent text-accent-foreground">
                    {a.user.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="text-sm leading-snug"><span className="font-medium">{a.user}</span> <span className="text-muted-foreground">{a.action}</span></div>
                  <div className="text-xs text-muted-foreground mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
