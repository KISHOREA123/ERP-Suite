"use client";

import { useState } from "react";
import { Sparkles, Target, TrendingUp, Boxes, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard } from "@/components/erp/primitives";
import { ComposedChart, Area, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { aiInsights, revenueTrend } from "@/lib/mock-data";
import ReactECharts from "echarts-for-react";
import { toast } from "sonner";

const forecastData = revenueTrend.map((d, i) => ({
  ...d,
  historical: i < 8 ? d.revenue : null,
  predicted: i >= 7 ? d.forecast : null,
  upper: i >= 7 ? d.forecast * 1.12 : null,
  lower: i >= 7 ? d.forecast * 0.88 : null,
}));

export default function Forecasting() {
  const [dismissed, setDismissed] = useState<number[]>([]);

  // Semicircular Gauge Options for Apache ECharts
  const accuracyGaugeOption = {
    tooltip: {
      formatter: "{b} : {c}%",
    },
    series: [
      {
        type: "gauge",
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        radius: "115%",
        center: ["50%", "85%"],
        axisLine: {
          lineStyle: {
            width: 8,
            color: [
              [0.3, "oklch(0.63 0.23 25)"], // Poor (Red)
              [0.7, "oklch(0.78 0.16 75)"], // Average (Yellow)
              [1, "oklch(0.72 0.18 145)"],  // Ideal (Green)
            ],
          },
        },
        pointer: {
          icon: "path://M12.8,0.7l12,20c1.2,2,0.1,4.7-2.1,4.7H2.1C0,25.4-1.2,22.7,0,20.7l12-20C12.2,0.3,12.5,0.3,12.8,0.7z",
          length: "45%",
          width: 8,
          offsetCenter: [0, "-10%"],
          itemStyle: {
            color: "auto",
          },
        },
        axisTick: {
          length: 6,
          lineStyle: {
            color: "auto",
            width: 1.5,
          },
        },
        splitLine: {
          length: 12,
          lineStyle: {
            color: "auto",
            width: 3,
          },
        },
        axisLabel: {
          color: "oklch(0.5 0.02 258)",
          fontSize: 9,
          distance: -40,
          formatter: function (value: number) {
            if (value === 80) return "Optimized";
            if (value === 50) return "Stable";
            if (value === 20) return "Low";
            return "";
          },
        },
        title: {
          offsetCenter: [0, "-35%"],
          fontSize: 11,
          color: "oklch(0.5 0.02 258)",
        },
        detail: {
          fontSize: 22,
          offsetCenter: [0, "-60%"],
          valueAnimation: true,
          formatter: "{value}%",
          color: "inherit",
          fontWeight: "bold",
        },
        data: [
          {
            value: 94.2,
            name: "Precision",
          },
        ],
      },
    ],
  };

  return (
    <div>
      <PageHeader
        title="AI Forecasting"
        subtitle="Predictive analytics powered by Amdox Intelligence Engine."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "AI Forecasting" }]}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
        <KpiCard label="Forecast Accuracy" value="94.2%" delta={1.8} icon={<Target className="h-4 w-4" />} accent="success" />
        <KpiCard label="Revenue Prediction" value="+18.4%" delta={3.2} icon={<TrendingUp className="h-4 w-4" />} />
        <KpiCard label="Demand Prediction" value="+12.6%" delta={2.1} icon={<Boxes className="h-4 w-4" />} accent="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Left Side: Confidence Spline Chart (Recharts) */}
        <div className="lg:col-span-2">
          <SectionCard
            title="Revenue Forecast · Next 4 months"
            subtitle="Solid line: historical · Dashed: AI prediction with confidence interval"
            action={<div className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-full bg-primary/10 text-primary"><Sparkles className="h-3 w-3" />Model v2.4</div>}
          >
            <div className="h-80">
              <ResponsiveContainer>
                <ComposedChart data={forecastData} margin={{ left: -10, right: 8 }}>
                  <defs>
                    <linearGradient id="conf" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(280 65% 60%)" stopOpacity={0.25} /><stop offset="100%" stopColor="hsl(280 65% 60%)" stopOpacity={0} /></linearGradient>
                  </defs>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="upper" stroke="none" fill="url(#conf)" name="Confidence" />
                  <Area type="monotone" dataKey="lower" stroke="none" fill="hsl(0 0% 100%)" />
                  <Line type="monotone" dataKey="historical" stroke="hsl(217 91% 60%)" strokeWidth={2.5} dot={{ r: 3 }} name="Historical" />
                  <Line type="monotone" dataKey="predicted" stroke="hsl(280 65% 60%)" strokeWidth={2.5} strokeDasharray="6 4" dot={{ r: 3 }} name="Predicted" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div><div className="text-xs text-muted-foreground uppercase tracking-wider">Confidence</div><div className="text-lg font-semibold">87%</div></div>
              <div><div className="text-xs text-muted-foreground uppercase tracking-wider">Trained on</div><div className="text-lg font-semibold">36 mo data</div></div>
              <div><div className="text-xs text-muted-foreground uppercase tracking-wider">Last update</div><div className="text-lg font-semibold">2 min ago</div></div>
            </div>
          </SectionCard>
        </div>

        {/* Right Side: ECharts Gauge */}
        <div className="lg:col-span-1">
          <SectionCard title="Intelligence Diagnostics" subtitle="Apache ECharts gauge monitoring prediction health">
            <div className="h-80 w-full flex items-center justify-center bg-muted/10 border border-border rounded-lg p-2 overflow-hidden">
              <div className="w-full h-full relative" style={{ minHeight: "260px" }}>
                <ReactECharts option={accuracyGaugeOption} style={{ height: "100%", width: "100%" }} />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <div className="mt-5">
        <h2 className="section-title mb-3 flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />AI Recommendations</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {aiInsights.filter((_, i) => !dismissed.includes(i)).map((ins, i) => {
            const originalIdx = aiInsights.indexOf(ins);
            const Icon = ins.tone === "warning" ? AlertTriangle : ins.tone === "success" ? CheckCircle2 : ins.tone === "danger" ? AlertTriangle : Info;
            const colorMap: Record<string, string> = { warning: "text-warning bg-warning/10 border-warning/20", success: "text-success bg-success/10 border-success/20", danger: "text-destructive bg-destructive/10 border-destructive/20", info: "text-info bg-info/10 border-info/20" };
            const color = colorMap[ins.tone] ?? colorMap.info;
            return (
              <div key={originalIdx} className={`p-4 rounded-lg border ${color.split(" ").slice(-1).join(" ")}`}>
                <div className="flex gap-3">
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${color.split(" ").slice(0, 2).join(" ")}`}><Icon className="h-4 w-4" /></div>
                  <div className="min-w-0">
                    <div className="font-medium text-sm">{ins.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{ins.body}</div>
                    <div className="mt-3 flex items-center gap-3 text-xs">
                      <button className="font-medium text-primary hover:underline cursor-pointer" onClick={() => { toast.success(`Action initiated: ${ins.title}`); setDismissed(d => [...d, originalIdx]); }}>Take action</button>
                      <button className="text-muted-foreground hover:text-foreground cursor-pointer" onClick={() => { toast("Insight dismissed"); setDismissed(d => [...d, originalIdx]); }}>Dismiss</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {dismissed.length === aiInsights.length && (
            <div className="col-span-2 text-center py-8 text-muted-foreground">All insights have been reviewed ✓</div>
          )}
        </div>
      </div>
    </div>
  );
}
