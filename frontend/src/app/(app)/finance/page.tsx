"use client";

import { useState } from "react";
import { DollarSign, TrendingUp, Wallet, ArrowDownUp, Download, Plus, Search, Filter, X } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLedgerEntries, useInvoices, useBills, useVendors, useCreateJournalEntry, useUpdateBillStatus, useUpdateInvoiceStatus, useCreateInvoice } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { revenueTrend, fmtCurrency } from "@/lib/mock-data";
import { toast } from "sonner";

export default function Finance() {
  const [tab, setTab] = useState("dashboard");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [journalOpen, setJournalOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  // Data fetching
  const { data: ledger = [], isLoading: ledgerLoading } = useLedgerEntries();
  const { data: invoices = [], isLoading: invoicesLoading } = useInvoices();
  const { data: bills = [], isLoading: billsLoading } = useBills();
  const { data: vendors = [] } = useVendors();

  // Mutations
  const createJournal = useCreateJournalEntry();
  const updateBill = useUpdateBillStatus();
  const updateInvoice = useUpdateInvoiceStatus();
  const createInvoice = useCreateInvoice();

  // Filter ledger entries
  const filteredLedger = ledger.filter((l: any) =>
    !ledgerSearch || `${l.ref} ${l.account} ${l.memo}`.toLowerCase().includes(ledgerSearch.toLowerCase())
  );

  // Journal entry form handler
  const handleCreateJournal = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createJournal.mutate(
      { ref: fd.get("ref") as string, debit: Number(fd.get("debit")), credit: Number(fd.get("credit")), account: fd.get("account") as string, memo: fd.get("memo") as string },
      { onSuccess: () => { setJournalOpen(false); toast.success("Journal entry created"); } }
    );
  };

  const handleCreateInvoice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    createInvoice.mutate(
      { id, customer: fd.get("customer") as string, amount: Number(fd.get("amount")), due: fd.get("due") as string },
      { onSuccess: () => { setInvoiceOpen(false); toast.success("Invoice created successfully!"); } }
    );
  };

  const handleExportLedger = () => {
    downloadCSV("ledger_export.csv", ["Date", "Ref", "Account", "Debit", "Credit", "Memo"], ledger.map((l: any) => [l.date, l.ref, l.account, l.debit, l.credit, l.memo]));
    toast.success("Ledger exported as CSV");
  };

  // Compute KPIs from real data
  const totalRevenue = invoices.reduce((s: number, i: any) => s + i.amount, 0);
  const totalExpense = bills.reduce((s: number, b: any) => s + b.amount, 0);

  return (
    <div>
      <PageHeader
        title="Finance"
        subtitle="General ledger, accounts payable, accounts receivable and cashflow."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Finance" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExportLedger}><Download className="h-4 w-4 mr-1.5" />Export</Button>
            <Dialog open={journalOpen} onOpenChange={setJournalOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-1.5" />New journal entry</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Journal Entry</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateJournal} className="space-y-3">
                  <div><Label>Reference</Label><Input name="ref" placeholder="JE-10500" required className="mt-1" /></div>
                  <div><Label>Account</Label><Input name="account" placeholder="4000 · Revenue" required className="mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Debit</Label><Input name="debit" type="number" defaultValue={0} className="mt-1" /></div>
                    <div><Label>Credit</Label><Input name="credit" type="number" defaultValue={0} className="mt-1" /></div>
                  </div>
                  <div><Label>Memo</Label><Input name="memo" placeholder="Description" required className="mt-1" /></div>
                  <Button type="submit" className="w-full" disabled={createJournal.isPending}>{createJournal.isPending ? "Creating..." : "Create Entry"}</Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="ledger">General Ledger</TabsTrigger>
          <TabsTrigger value="ap">Accounts Payable</TabsTrigger>
          <TabsTrigger value="ar">Accounts Receivable</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-5 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard label="Total Revenue" value={fmtCurrency(totalRevenue || 4_280_500)} delta={12.4} icon={<DollarSign className="h-4 w-4" />} />
            <KpiCard label="Expenses" value={fmtCurrency(totalExpense || 3_156_200)} delta={6.2} icon={<Wallet className="h-4 w-4" />} accent="warning" />
            <KpiCard label="Profit" value={fmtCurrency((totalRevenue || 4_280_500) - (totalExpense || 3_156_200))} delta={8.2} icon={<TrendingUp className="h-4 w-4" />} accent="success" />
            <KpiCard label="Cash Flow" value={fmtCurrency(842_900)} delta={4.1} icon={<ArrowDownUp className="h-4 w-4" />} />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <SectionCard title="Monthly Revenue" subtitle="Last 12 months">
              <div className="h-72">
                <ResponsiveContainer>
                  <AreaChart data={revenueTrend} margin={{ left: -10, right: 8 }}>
                    <defs><linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                    <XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Area dataKey="revenue" stroke="hsl(217 91% 60%)" strokeWidth={2} fill="url(#r2)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
            <SectionCard title="Expenses Breakdown" subtitle="Monthly">
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={revenueTrend} margin={{ left: -10, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                    <XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="expense" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="ledger" className="mt-5">
          <SectionCard title="General Ledger" subtitle={`${filteredLedger.length} entries`} action={
            <div className="flex gap-2">
              <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={ledgerSearch} onChange={e => setLedgerSearch(e.target.value)} placeholder="Search entries" className="pl-8 h-8 w-48" /></div>
              {ledgerSearch && <Button variant="ghost" size="sm" onClick={() => setLedgerSearch("")}><X className="h-3.5 w-3.5" /></Button>}
            </div>
          }>
            {ledgerLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead><TableHead>Ref</TableHead><TableHead>Account</TableHead>
                  <TableHead className="text-right">Debit</TableHead><TableHead className="text-right">Credit</TableHead>
                  <TableHead>Memo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLedger.map((l: any, i: number) => (
                  <TableRow key={l.id || i}>
                    <TableCell className="text-xs text-muted-foreground">{l.date}</TableCell>
                    <TableCell className="font-mono text-xs">{l.ref}</TableCell>
                    <TableCell className="font-medium">{l.account}</TableCell>
                    <TableCell className="text-right tabular-nums">{l.debit ? fmtCurrency(l.debit) : "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{l.credit ? fmtCurrency(l.credit) : "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{l.memo}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="ap" className="mt-5 space-y-4">
          <SectionCard title="Vendor Bills" subtitle={`${bills.length} bills`}>
            {billsLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Bill #</TableHead><TableHead>Vendor</TableHead>
                <TableHead className="text-right">Amount</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {bills.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs">{b.id}</TableCell>
                    <TableCell className="font-medium">{b.vendor}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(b.amount)}</TableCell>
                    <TableCell className="text-sm">{b.due}</TableCell>
                    <TableCell><StatusPill status={b.status} /></TableCell>
                    <TableCell>
                      {b.status !== "Approved" && (
                        <Button variant="ghost" size="sm" className="text-xs" onClick={() => updateBill.mutate({ id: b.id, status: "Approved" }, { onSuccess: () => toast.success(`Bill ${b.id} approved`) })}>Approve</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </SectionCard>
          <SectionCard title="Vendors" subtitle={`${vendors.length} active vendors`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {vendors.slice(0, 6).map((v: any) => (
                <div key={v.id} className="p-4 rounded-lg border border-border hover:border-primary/40 transition-colors">
                  <div className="flex items-start justify-between">
                    <div><div className="font-medium text-sm">{v.name}</div><div className="text-xs text-muted-foreground mt-0.5">{v.category}</div></div>
                    <StatusPill status={v.status} />
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div><div className="text-[10px] text-muted-foreground uppercase tracking-wider">YTD Spend</div><div className="text-sm font-semibold tabular-nums">{fmtCurrency(v.spend)}</div></div>
                    <div className="text-xs">⭐ {v.rating}</div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="ar" className="mt-5">
          <SectionCard
            title="Customer Invoices"
            subtitle={`${invoices.length} invoices`}
            action={
              <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1.5" />New invoice
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
                  <form onSubmit={handleCreateInvoice} className="space-y-3">
                    <div><Label htmlFor="customer">Customer Name</Label><Input id="customer" name="customer" required className="mt-1" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label htmlFor="amount">Amount ($)</Label><Input id="amount" name="amount" type="number" required className="mt-1" /></div>
                      <div><Label htmlFor="due">Due Date</Label><Input id="due" name="due" type="date" required className="mt-1" /></div>
                    </div>
                    <Button type="submit" className="w-full" disabled={createInvoice.isPending}>{createInvoice.isPending ? "Creating..." : "Create Invoice"}</Button>
                  </form>
                </DialogContent>
              </Dialog>
            }
          >
            {invoicesLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Invoice #</TableHead><TableHead>Customer</TableHead>
                <TableHead className="text-right">Amount</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {invoices.map((inv: any) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-xs">{inv.id}</TableCell>
                    <TableCell className="font-medium">{inv.customer}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(inv.amount)}</TableCell>
                    <TableCell className="text-sm">{inv.due}</TableCell>
                    <TableCell><StatusPill status={inv.status} /></TableCell>
                    <TableCell>
                      {inv.status !== "Paid" && (
                        <Button variant="ghost" size="sm" className="text-xs" onClick={() => updateInvoice.mutate({ id: inv.id, status: "Paid" }, { onSuccess: () => toast.success(`Invoice ${inv.id} marked as paid`) })}>Mark Paid</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
