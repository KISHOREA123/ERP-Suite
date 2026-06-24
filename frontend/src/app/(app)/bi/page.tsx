"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, BarChart3, PieChart, LineChart as LineIcon, TrendingUp, Save, Share2, X } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  BarChart, Bar, LineChart, Line, PieChart as RePie, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { revenueTrend, expenseBreakdown } from "@/lib/mock-data";
import { toast } from "sonner";
import * as d3 from "d3";

const palette = ["hsl(217 91% 60%)", "hsl(142 71% 45%)", "hsl(38 92% 50%)", "hsl(0 84% 60%)", "hsl(280 65% 60%)"];

interface D3Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  value: number;
}

interface Widget {
  id: string;
  type: "d3" | "bar" | "line" | "pie" | "kpi";
  title: string;
  subtitle: string;
}

export default function BI() {
  const d3ContainerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Dynamic widgets state
  const [widgets, setWidgets] = useState<Widget[]>([
    { id: "d3", type: "d3", title: "Enterprise Operational Flow (D3.js)", subtitle: "Drag nodes to analyze department dependencies" },
    { id: "revenue", type: "bar", title: "Revenue by Month (Recharts)", subtitle: "Standard reporting view" },
    { id: "expense", type: "pie", title: "Expense Categories (Recharts)", subtitle: "Budget categories distribution" },
    { id: "forecast", type: "line", title: "Forecast Trend (Recharts)", subtitle: "Estimated Q3 pipeline model" },
  ]);

  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customType, setCustomType] = useState<"bar" | "line" | "pie" | "kpi">("bar");

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("bi_widgets");
    if (saved) {
      try {
        setWidgets(JSON.parse(saved));
      } catch (e) {
        // use default
      }
    }
  }, []);

  // D3 force simulation effect
  useEffect(() => {
    const hasD3 = widgets.some((w) => w.type === "d3");
    if (!hasD3 || !svgRef.current || !d3ContainerRef.current) return;

    const width = d3ContainerRef.current.clientWidth || 400;
    const height = 240;

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height);

    svg.selectAll("*").remove();

    const nodes: D3Node[] = [
      { id: "Finance", group: 1 },
      { id: "HR", group: 2 },
      { id: "Supply Chain", group: 3 },
      { id: "Projects", group: 4 },
      { id: "AI Engine", group: 5 },
    ];

    const links: D3Link[] = [
      { source: "Finance", target: "AI Engine", value: 5 },
      { source: "HR", target: "AI Engine", value: 3 },
      { source: "Supply Chain", target: "Finance", value: 8 },
      { source: "Projects", target: "HR", value: 4 },
      { source: "Projects", target: "Finance", value: 6 },
      { source: "Supply Chain", target: "AI Engine", value: 2 },
    ];

    const simulation = d3.forceSimulation<D3Node>(nodes)
      .force("link", d3.forceLink<D3Node, D3Link>(links).id((d) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "oklch(0.92 0.01 255)")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", (d) => Math.sqrt(d.value) * 1.5);

    const node = svg.append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .selectAll<SVGCircleElement, D3Node>("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 12)
      .attr("fill", (d) => palette[d.group % palette.length])
      .call(d3.drag<SVGCircleElement, D3Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended)
      );

    const text = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d) => d.id)
      .attr("font-size", "10px")
      .attr("font-family", "sans-serif")
      .attr("fill", "oklch(0.5 0.02 258)")
      .attr("dx", 15)
      .attr("dy", 4);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d) => d.x!)
        .attr("cy", (d) => d.y!);

      text
        .attr("x", (d) => d.x!)
        .attr("y", (d) => d.y!);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [widgets]);

  // Widget handlers
  const handleAddWidget = (type: "bar" | "line" | "pie" | "kpi", title?: string) => {
    const id = `widget-${Date.now()}`;
    const defaultTitles = {
      bar: "Revenue Analysis Chart",
      line: "Forecast Trend Model",
      pie: "Expense Distribution Chart",
      kpi: "Operational Performance KPI",
    };
    const newWidget: Widget = {
      id,
      type,
      title: title || defaultTitles[type],
      subtitle: "Custom business intelligence view",
    };
    setWidgets((prev) => [...prev, newWidget]);
    toast.success(`Added new ${type.toUpperCase()} widget`);
  };

  const handleRemoveWidget = (id: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
    toast.success("Widget removed from canvas");
  };

  const handleSaveLayout = () => {
    localStorage.setItem("bi_widgets", JSON.stringify(widgets));
    toast.success("BI Dashboard layout saved to local storage!");
  };

  const handleShareDashboard = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Dashboard share link copied to clipboard!");
    }
  };

  const handleAddCustomWidgetSubmit = () => {
    if (!customTitle.trim()) {
      toast.error("Please enter a widget title");
      return;
    }
    handleAddWidget(customType, customTitle.trim());
    setCustomTitle("");
    setAddWidgetOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Business Intelligence"
        subtitle="Build dashboards, explore data and share insights."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "BI" }]}
        actions={<>
          <Button variant="outline" size="sm" onClick={handleShareDashboard}><Share2 className="h-4 w-4 mr-1.5" />Share</Button>
          <Button variant="outline" size="sm" onClick={handleSaveLayout}><Save className="h-4 w-4 mr-1.5" />Save</Button>
          <Button size="sm" onClick={() => setAddWidgetOpen(true)}><Plus className="h-4 w-4 mr-1.5" />Add widget</Button>
        </>}
      />

      {/* Widget library */}
      <div className="surface-1 p-3 mb-5 flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground self-center mr-2">Click widgets to add to your canvas:</span>
        {[
          { icon: BarChart3, label: "Bar", type: "bar" as const },
          { icon: LineIcon, label: "Line", type: "line" as const },
          { icon: PieChart, label: "Pie", type: "pie" as const },
          { icon: TrendingUp, label: "KPI", type: "kpi" as const },
        ].map((w) => (
          <button
            key={w.label}
            onClick={() => handleAddWidget(w.type)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-dashed border-border hover:border-primary hover:bg-primary/5 text-xs cursor-pointer transition-all"
          >
            <w.icon className="h-3.5 w-3.5 text-primary" />{w.label}
          </button>
        ))}
      </div>

      {/* Custom Widget Creation Dialog */}
      <Dialog open={addWidgetOpen} onOpenChange={setAddWidgetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Widget</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label htmlFor="widgetTitle">Widget Title</Label>
              <Input
                id="widgetTitle"
                placeholder="e.g. Q3 Pipeline Growth"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="widgetType">Chart Type</Label>
              <select
                id="widgetType"
                value={customType}
                onChange={(e) => setCustomType(e.target.value as any)}
                className="w-full mt-1.5 p-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="bar">Bar Chart (Revenue)</option>
                <option value="line">Line Chart (Forecast)</option>
                <option value="pie">Pie Chart (Expenses)</option>
                <option value="kpi">KPI Card (Efficiency)</option>
              </select>
            </div>
            <Button className="w-full mt-2" onClick={handleAddCustomWidgetSubmit}>
              Add Widget
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Grid Canvas */}
      <div className="grid lg:grid-cols-2 gap-4">
        {widgets.map((widget) => {
          const cardAction = (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleRemoveWidget(widget.id)}
              className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              title="Remove widget"
            >
              <X className="h-4 w-4" />
            </Button>
          );

          if (widget.type === "d3") {
            return (
              <SectionCard
                key={widget.id}
                title={widget.title}
                subtitle={widget.subtitle}
                action={cardAction}
              >
                <div ref={d3ContainerRef} className="h-64 w-full bg-muted/10 rounded-lg flex items-center justify-center overflow-hidden border border-border">
                  <svg ref={svgRef} className="max-w-full" />
                </div>
              </SectionCard>
            );
          }

          if (widget.type === "bar") {
            return (
              <SectionCard
                key={widget.id}
                title={widget.title}
                subtitle={widget.subtitle}
                action={cardAction}
              >
                <div className="h-64">
                  <ResponsiveContainer>
                    <BarChart data={revenueTrend} margin={{ left: -10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                      <XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      <Bar dataKey="revenue" fill={palette[0]} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            );
          }

          if (widget.type === "pie") {
            return (
              <SectionCard
                key={widget.id}
                title={widget.title}
                subtitle={widget.subtitle}
                action={cardAction}
              >
                <div className="h-64">
                  <ResponsiveContainer>
                    <RePie>
                      <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85}>
                        {expenseBreakdown.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    </RePie>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            );
          }

          if (widget.type === "line") {
            return (
              <SectionCard
                key={widget.id}
                title={widget.title}
                subtitle={widget.subtitle}
                action={cardAction}
              >
                <div className="h-64">
                  <ResponsiveContainer>
                    <LineChart data={revenueTrend} margin={{ left: -10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                      <XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      <Line dataKey="forecast" stroke={palette[4]} strokeWidth={2} />
                      <Line dataKey="revenue" stroke={palette[0]} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            );
          }

          if (widget.type === "kpi") {
            return (
              <SectionCard
                key={widget.id}
                title={widget.title}
                subtitle={widget.subtitle}
                action={cardAction}
              >
                <div className="h-64 flex flex-col justify-center items-center gap-3">
                  <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Operational Health Index</div>
                  <div className="text-5xl font-extrabold text-primary tracking-tight">91.8%</div>
                  <div className="flex items-center gap-1.5 text-xs text-success bg-success/15 px-2.5 py-1 rounded-full font-medium mt-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    +1.6% vs last month
                  </div>
                </div>
              </SectionCard>
            );
          }

          return null;
        })}

        {widgets.length === 0 && (
          <div className="col-span-2 text-center py-20 border border-dashed border-border rounded-lg bg-muted/10">
            <p className="text-muted-foreground text-sm">Your canvas is empty.</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Click buttons in the library to populate widgets.</p>
          </div>
        )}
      </div>
    </div>
  );
}
