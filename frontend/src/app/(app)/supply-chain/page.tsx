"use client";

import { useState } from "react";
import { Truck, Building, TrendingUp, ShoppingCart, Plus, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useVendors, usePurchaseOrders, useCreatePurchaseOrder } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { fmtCurrency } from "@/lib/mock-data";
import { toast } from "sonner";

const spendData = [
  { m: "Jan", spend: 240 }, { m: "Feb", spend: 280 }, { m: "Mar", spend: 320 },
  { m: "Apr", spend: 300 }, { m: "May", spend: 360 }, { m: "Jun", spend: 410 },
];

export default function SupplyChain() {
  const [poOpen, setPoOpen] = useState(false);
  const { data: vendors = [] } = useVendors();
  const { data: purchaseOrders = [] } = usePurchaseOrders();
  const createPO = useCreatePurchaseOrder();

  const handleCreatePO = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = `PO-${Math.floor(55000 + Math.random() * 1000)}`;
    createPO.mutate(
      { id, vendor: fd.get("vendor") as string, amount: Number(fd.get("amount")), items: Number(fd.get("items")) },
      { onSuccess: () => { setPoOpen(false); toast.success("Purchase order created"); } }
    );
  };

  const handleExport = () => {
    downloadCSV("purchase_orders.csv", ["PO #", "Vendor", "Amount", "Items", "Status", "Created"], purchaseOrders.map((p: any) => [p.id, p.vendor, p.amount, p.items, p.status, p.created]));
    toast.success("Purchase orders exported as CSV");
  };

  return (
    <div>
      <PageHeader
        title="Supply Chain"
        subtitle="Procurement, vendors, purchase orders and spend analytics."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Supply Chain" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-1.5" />Export</Button>
            <Dialog open={poOpen} onOpenChange={setPoOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />New PO</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Purchase Order</DialogTitle></DialogHeader>
                <form onSubmit={handleCreatePO} className="space-y-3">
                  <div><Label>Vendor</Label><Input name="vendor" required className="mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Amount ($)</Label><Input name="amount" type="number" required className="mt-1" /></div>
                    <div><Label>Items Count</Label><Input name="items" type="number" required className="mt-1" /></div>
                  </div>
                  <Button type="submit" className="w-full" disabled={createPO.isPending}>{createPO.isPending ? "Creating..." : "Create PO"}</Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />
      <Tabs defaultValue="dashboard">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
          <TabsTrigger value="po">Purchase Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-5 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard label="Open POs" value={String(purchaseOrders.filter((p: any) => p.status !== "Fulfilled").length || 34)} delta={4} icon={<ShoppingCart className="h-4 w-4" />} />
            <KpiCard label="Active Vendors" value={String(vendors.length || 87)} delta={2} icon={<Building className="h-4 w-4" />} />
            <KpiCard label="In Transit" value={String(purchaseOrders.filter((p: any) => p.status === "In Transit").length || 18)} icon={<Truck className="h-4 w-4" />} accent="warning" />
            <KpiCard label="Monthly Spend" value={fmtCurrency(410_000)} delta={13.8} icon={<TrendingUp className="h-4 w-4" />} accent="danger" />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <SectionCard title="Spend Analytics" subtitle="Last 6 months · $K">
              <div className="h-64"><ResponsiveContainer><BarChart data={spendData} margin={{ left: -10 }}><CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} /><XAxis dataKey="m" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Bar dataKey="spend" fill="hsl(217 91% 60%)" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
            </SectionCard>
            <SectionCard title="Top Vendor Performance">
              <div className="space-y-3">
                {vendors.slice(0, 5).map((v: any) => (
                  <div key={v.id} className="grid grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{v.name}</div>
                      <div className="h-1.5 mt-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-success" style={{ width: `${(v.rating / 5) * 100}%` }} /></div>
                    </div>
                    <div className="text-xs font-medium tabular-nums">{v.rating} / 5.0</div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="vendors" className="mt-5">
          <SectionCard title="Vendors" subtitle={`${vendors.length} vendors`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {vendors.map((v: any) => (
                <div key={v.id} className="p-4 rounded-lg border border-border hover:border-primary/40 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0"><div className="font-medium text-sm truncate">{v.name}</div><div className="text-xs text-muted-foreground">{v.category}</div></div>
                    <StatusPill status={v.status} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div><div className="text-muted-foreground">Spend</div><div className="font-semibold tabular-nums">{fmtCurrency(v.spend)}</div></div>
                    <div><div className="text-muted-foreground">Rating</div><div className="font-semibold">⭐ {v.rating}</div></div>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="po" className="mt-5">
          <SectionCard title="Purchase Orders">
            <Table>
              <TableHeader><TableRow><TableHead>PO #</TableHead><TableHead>Vendor</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Items</TableHead><TableHead>Created</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {purchaseOrders.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.id}</TableCell>
                    <TableCell className="font-medium text-sm">{p.vendor}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(p.amount)}</TableCell>
                    <TableCell className="text-sm">{p.items}</TableCell>
                    <TableCell className="text-sm">{p.created}</TableCell>
                    <TableCell><StatusPill status={p.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
