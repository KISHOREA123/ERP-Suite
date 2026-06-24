"use client";

import { useState } from "react";
import { FolderKanban, CheckSquare, DollarSign, Plus, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useProjects, useTasks, useCreateProject, useUpdateTaskColumn } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { fmtCurrency } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const COLUMNS = ["Backlog", "To Do", "In Progress", "Review", "Completed"] as const;

export default function Projects() {
  const [addOpen, setAddOpen] = useState(false);
  const { data: projects = [] } = useProjects();
  const { data: kanban = {} } = useTasks();
  const createProj = useCreateProject();
  const moveTask = useUpdateTaskColumn();

  const GANTT = projects.slice(0, 5).map((p: any, i: number) => ({ ...p, start: 5 + i * 8, span: 30 - i * 3 }));
  const totalBudget = projects.reduce((s: number, p: any) => s + p.budget, 0);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = `PRJ-${Math.floor(100 + Math.random() * 900)}`;
    createProj.mutate(
      { id, name: fd.get("name") as string, lead: fd.get("lead") as string, budget: Number(fd.get("budget")), due: fd.get("due") as string },
      { onSuccess: () => { setAddOpen(false); toast.success("Project created"); } }
    );
  };

  const handleExport = () => {
    downloadCSV("projects_export.csv", ["ID", "Name", "Lead", "Progress", "Status", "Budget", "Due"], projects.map((p: any) => [p.id, p.name, p.lead, p.progress, p.status, p.budget, p.due]));
    toast.success("Projects exported as CSV");
  };

  return (
    <div>
      <PageHeader
        title="Project Management"
        subtitle="Plan, track and deliver work across teams."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Projects" }]}
        actions={<>
          <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-1.5" />Export</Button>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />New project</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Project</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-3">
                <div><Label>Project Name</Label><Input name="name" required className="mt-1" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Lead</Label><Input name="lead" required className="mt-1" /></div>
                  <div><Label>Budget ($)</Label><Input name="budget" type="number" required className="mt-1" /></div>
                </div>
                <div><Label>Due Date</Label><Input name="due" type="date" required className="mt-1" /></div>
                <Button type="submit" className="w-full" disabled={createProj.isPending}>{createProj.isPending ? "Creating..." : "Create Project"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </>}
      />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="gantt">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <KpiCard label="Active Projects" value={String(projects.length || 47)} delta={5} icon={<FolderKanban className="h-4 w-4" />} />
            <KpiCard label="Open Tasks" value={String(Object.values(kanban).flat().length || 284)} delta={-12} icon={<CheckSquare className="h-4 w-4" />} accent="warning" />
            <KpiCard label="Total Budget" value={fmtCurrency(totalBudget || 6_460_000)} delta={2.4} icon={<DollarSign className="h-4 w-4" />} accent="success" />
          </div>
          <SectionCard title="All Projects">
            <div className="space-y-4">
              {projects.map((p: any) => (
                <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:flex sm:items-center sm:justify-between p-3 rounded-lg hover:bg-muted/40">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground font-mono">{p.id}</span>
                      <StatusPill status={p.status} />
                    </div>
                    <div className="font-medium text-sm">{p.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Lead: {p.lead} · Due {p.due} · {fmtCurrency(p.budget)}</div>
                    <div className="mt-2 flex items-center gap-2"><Progress value={p.progress} className="h-1.5 flex-1" /><span className="text-xs font-medium tabular-nums w-8 text-right">{p.progress}%</span></div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="kanban" className="mt-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {COLUMNS.map((col) => (
              <div key={col} className="surface-1 p-3 bg-muted/30 min-h-[400px]">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-semibold uppercase tracking-wider">{col}</div>
                  <span className="text-[10px] bg-background border border-border px-1.5 py-0.5 rounded">{(kanban as any)[col]?.length || 0}</span>
                </div>
                <div className="space-y-2">
                  {((kanban as any)[col] || []).map((t: any) => (
                    <DropdownMenu key={t.id}>
                      <DropdownMenuTrigger asChild>
                        <div className="p-3 rounded-md bg-background border border-border hover:border-primary/40 cursor-pointer shadow-xs transition-colors">
                          <div className="text-[10px] font-mono text-muted-foreground">{t.id}</div>
                          <div className="text-sm font-medium mt-0.5">{t.title}</div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className={cn(
                              "text-[10px] font-medium px-1.5 py-0.5 rounded",
                              t.priority === "High" && "bg-destructive/10 text-destructive",
                              t.priority === "Medium" && "bg-warning/15 text-warning",
                              t.priority === "Low" && "bg-muted text-muted-foreground",
                            )}>{t.priority}</span>
                            <Avatar className="h-5 w-5"><AvatarFallback className="text-[9px] bg-primary/15 text-primary">{t.assignee}</AvatarFallback></Avatar>
                          </div>
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        {COLUMNS.filter(c => c !== col).map(c => (
                          <DropdownMenuItem key={c} onClick={() => moveTask.mutate({ id: t.id, column: c }, { onSuccess: () => toast.success(`Moved to ${c}`) })}>
                            Move to {c}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="gantt" className="mt-5">
          <SectionCard title="Timeline" subtitle="Q3 2026">
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                <div className="grid grid-cols-[200px_1fr] gap-2 mb-2">
                  <div />
                  <div className="grid grid-cols-12 text-[10px] text-muted-foreground border-b border-border pb-1">
                    {["Jul W1", "W2", "W3", "W4", "Aug W1", "W2", "W3", "W4", "Sep W1", "W2", "W3", "W4"].map((w) => <div key={w} className="text-center">{w}</div>)}
                  </div>
                </div>
                <div className="space-y-2">
                  {GANTT.map((p: any) => (
                    <div key={p.id} className="grid grid-cols-[200px_1fr] gap-2 items-center">
                      <div className="text-xs font-medium truncate pr-2">{p.name}</div>
                      <div className="relative h-7 bg-muted/40 rounded">
                        <div className="absolute h-full rounded gradient-primary shadow-sm flex items-center px-2 text-[10px] text-white font-medium" style={{ left: `${p.start}%`, width: `${p.span}%` }}>
                          {p.progress}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
