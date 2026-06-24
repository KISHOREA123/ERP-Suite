"use client";

import { useState } from "react";
import { Search, Filter, Download, ShieldCheck, X } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/erp/primitives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuditLogs } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { toast } from "sonner";

export default function AuditLogs() {
  const [q, setQ] = useState("");
  const { data: auditLogs = [], isLoading } = useAuditLogs(q);

  const handleExport = () => {
    downloadCSV("audit_logs.csv", ["Date", "User", "Action", "Module", "IP"], auditLogs.map((l: any) => [l.date, l.user, l.action, l.module, l.ip]));
    toast.success("Audit logs exported as CSV");
  };

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        subtitle="Tamper-evident log of every action across your workspace."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Audit Logs" }]}
        actions={<Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-1.5" />Export</Button>}
      />
      <SectionCard
        title="Activity Log"
        subtitle={`${auditLogs.length} entries`}
        action={
          <div className="flex gap-2">
            <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search user, action..." className="pl-8 h-8 w-56" /></div>
            {q && <Button variant="ghost" size="sm" onClick={() => setQ("")}><X className="h-3.5 w-3.5" /></Button>}
          </div>
        }
      >
        {isLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
        <Table>
          <TableHeader><TableRow>
            <TableHead>Time</TableHead><TableHead>User</TableHead><TableHead>Action</TableHead>
            <TableHead>Module</TableHead><TableHead>IP Address</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {auditLogs.map((l: any, i: number) => (
              <TableRow key={l.id || i}>
                <TableCell className="text-xs text-muted-foreground tabular-nums">{l.date}</TableCell>
                <TableCell className="text-sm font-medium">{l.user}</TableCell>
                <TableCell><span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary"><ShieldCheck className="h-3 w-3" />{l.action}</span></TableCell>
                <TableCell className="text-sm">{l.module}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">{l.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}

        {/* Timeline view */}
        <div className="mt-8 pt-6 border-t border-border">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Timeline view</div>
          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-1 before:bottom-1 before:w-px before:bg-border">
            {auditLogs.slice(0, 4).map((l: any, i: number) => (
              <div key={l.id || i} className="relative">
                <div className="absolute -left-[18px] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
                <div className="text-xs text-muted-foreground">{l.date}</div>
                <div className="text-sm"><span className="font-medium">{l.user}</span> · <span className="font-mono text-xs">{l.action}</span> in <span className="font-medium">{l.module}</span></div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
