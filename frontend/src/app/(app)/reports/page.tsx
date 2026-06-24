"use client";

import { FileText, Download, FileSpreadsheet, FileType } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { downloadCSV } from "@/lib/api-client";
import { toast } from "sonner";

const reports = [
  { name: "Profit & Loss Statement", category: "Finance", updated: "2026-06-21", csvHeaders: ["Period", "Revenue", "Expenses", "Net Profit"], csvRows: [["Q1 2026", "1280000", "940000", "340000"], ["Q2 2026", "1420000", "1060000", "360000"]] },
  { name: "Balance Sheet", category: "Finance", updated: "2026-06-21", csvHeaders: ["Category", "Amount"], csvRows: [["Assets", "8240000"], ["Liabilities", "3180000"], ["Equity", "5060000"]] },
  { name: "Cash Flow Statement", category: "Finance", updated: "2026-06-20", csvHeaders: ["Type", "Amount"], csvRows: [["Operating", "842900"], ["Investing", "-312000"], ["Financing", "-180000"]] },
  { name: "Employee Headcount", category: "HR", updated: "2026-06-21", csvHeaders: ["Department", "Count"], csvRows: [["Engineering", "412"], ["Operations", "286"], ["Product", "198"]] },
  { name: "Attendance Summary", category: "HR", updated: "2026-06-21", csvHeaders: ["Period", "Avg Rate"], csvRows: [["June W1", "94.2%"], ["June W2", "93.8%"], ["June W3", "95.1%"]] },
  { name: "Inventory Valuation", category: "Inventory", updated: "2026-06-20", csvHeaders: ["Warehouse", "Items", "Value"], csvRows: [["Rotterdam DC", "12400", "2140000"], ["Chicago DC", "8240", "1860000"]] },
  { name: "Vendor Performance", category: "Supply Chain", updated: "2026-06-19", csvHeaders: ["Vendor", "Rating", "Spend"], csvRows: [["Helios Cloud", "4.8", "612900"], ["Apex Logistics", "4.6", "482300"]] },
  { name: "Project Profitability", category: "Projects", updated: "2026-06-21", csvHeaders: ["Project", "Budget", "Spent", "Variance"], csvRows: [["Atlas Platform", "1240000", "967200", "272800"], ["Mercury POS", "680000", "489600", "190400"]] },
];

function handleDownload(report: typeof reports[0], format: "csv" | "excel" | "pdf") {
  if (format === "csv") {
    downloadCSV(`${report.name.replace(/ /g, "_").toLowerCase()}.csv`, report.csvHeaders, report.csvRows);
    toast.success(`${report.name} downloaded as CSV`);
  } else if (format === "excel") {
    // For demo, download as CSV with .xls extension
    downloadCSV(`${report.name.replace(/ /g, "_").toLowerCase()}.xls`, report.csvHeaders, report.csvRows);
    toast.success(`${report.name} downloaded as Excel`);
  } else {
    // For demo, generate a text-based report
    const content = [report.name, "=" .repeat(40), "", report.csvHeaders.join("\t"), ...report.csvRows.map(r => r.join("\t"))].join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.name.replace(/ /g, "_").toLowerCase()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${report.name} downloaded as PDF (text format)`);
  }
}

export default function Reports() {
  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Standard and custom reports across every module."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Reports" }]}
      />
      <SectionCard title="Available Reports">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {reports.map((r) => (
            <div key={r.name} className="p-4 rounded-lg border border-border hover:border-primary/40 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-muted">{r.category}</span>
              </div>
              <div className="mt-3 font-medium text-sm">{r.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Updated {r.updated}</div>
              <div className="mt-3 flex gap-1.5">
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => handleDownload(r, "pdf")}><FileType className="h-3 w-3 mr-1" />PDF</Button>
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => handleDownload(r, "excel")}><FileSpreadsheet className="h-3 w-3 mr-1" />Excel</Button>
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => handleDownload(r, "csv")}><Download className="h-3 w-3 mr-1" />CSV</Button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
