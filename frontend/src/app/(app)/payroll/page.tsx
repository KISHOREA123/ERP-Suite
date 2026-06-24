"use client";

import { useState } from "react";
import { Banknote, Users, Clock, Download, Play, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEmployees } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { fmtCurrency } from "@/lib/mock-data";
import { toast } from "sonner";

export default function Payroll() {
  const [runOpen, setRunOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const { data: employees = [] } = useEmployees();

  const rows = employees.slice(0, 8).map((e: any, i: number) => {
    const salary = 7800 + i * 540;
    const tax = Math.round(salary * 0.28);
    return { ...e, salary, tax, net: salary - tax };
  });

  const handleRunPayroll = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setRunOpen(false);
      toast.success("Payroll run completed for June 2026");
    }, 2000);
  };

  const handleExportPayslips = () => {
    downloadCSV("payslips_june_2026.csv", ["Employee", "Department", "Gross Salary", "Tax", "Net Pay"],
      rows.map((r: any) => [r.name, r.dept, r.salary, r.tax, r.net]));
    toast.success("Payslips exported as CSV");
  };

  const handleDownloadPayslip = (name: string, salary: number, tax: number, net: number) => {
    downloadCSV(`payslip_${name.replace(/ /g, "_")}.csv`, ["Field", "Value"],
      [["Employee", name], ["Period", "June 2026"], ["Gross Salary", String(salary)], ["Tax (28%)", String(tax)], ["Net Pay", String(net)]]);
    toast.success(`Payslip downloaded for ${name}`);
  };

  return (
    <div>
      <PageHeader
        title="Payroll"
        subtitle="June 2026 payroll run · 1,284 employees"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Payroll" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExportPayslips}><Download className="h-4 w-4 mr-1.5" />Payslips</Button>
            <Button size="sm" onClick={() => setRunOpen(true)}><Play className="h-4 w-4 mr-1.5" />Run payroll</Button>
          </>
        }
      />

      <Dialog open={runOpen} onOpenChange={setRunOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Run Payroll — June 2026</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">This will process payroll for <strong>{rows.length}</strong> employees with a total of <strong>{fmtCurrency(rows.reduce((s: number, r: any) => s + r.net, 0))}</strong> in net pay.</p>
            <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-sm">⚠️ This action will be recorded in the audit log and notify all department heads.</div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setRunOpen(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleRunPayroll} disabled={running}>{running ? "Processing..." : "Confirm & Run"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        <KpiCard label="Total Payroll (June)" value={fmtCurrency(612_400)} delta={1.1} icon={<Banknote className="h-4 w-4" />} />
        <KpiCard label="Employees Paid" value="1,261" delta={0} icon={<Users className="h-4 w-4" />} accent="success" />
        <KpiCard label="Pending Payroll" value="23" icon={<Clock className="h-4 w-4" />} accent="warning" />
      </div>

      <SectionCard title="Payroll Processing — June 2026" subtitle="Review before final run">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Employee</TableHead><TableHead>Department</TableHead>
            <TableHead className="text-right">Gross Salary</TableHead><TableHead className="text-right">Tax</TableHead>
            <TableHead className="text-right">Net Pay</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.map((r: any) => (
              <TableRow key={r.id}>
                <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-[10px] bg-accent">{r.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback></Avatar><div className="text-sm font-medium">{r.name}</div></div></TableCell>
                <TableCell className="text-sm">{r.dept}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtCurrency(r.salary)}</TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">{fmtCurrency(r.tax)}</TableCell>
                <TableCell className="text-right tabular-nums font-semibold">{fmtCurrency(r.net)}</TableCell>
                <TableCell><StatusPill status="Approved" /></TableCell>
                <TableCell><Button variant="ghost" size="sm" className="text-xs" onClick={() => handleDownloadPayslip(r.name, r.salary, r.tax, r.net)}><FileText className="h-3.5 w-3.5 mr-1" />Payslip</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
    </div>
  );
}
