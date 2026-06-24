"use client";

import { useState } from "react";
import { Boxes, AlertTriangle, DollarSign, Warehouse, Plus, Download, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useInventory, useAddInventoryItem } from "@/lib/queries";
import { downloadCSV } from "@/lib/api-client";
import { fmtCurrency } from "@/lib/mock-data";
import { toast } from "sonner";

const warehouses = [
  { name: "Rotterdam DC", items: 12_400, util: 78 },
  { name: "Chicago DC", items: 8_240, util: 64 },
  { name: "Shenzhen DC", items: 21_800, util: 91 },
  { name: "Dubai DC", items: 4_120, util: 38 },
];

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const { data: inventory = [], isLoading } = useInventory(search);
  const addItem = useAddInventoryItem();

  const totalValue = inventory.reduce((s: number, i: any) => s + i.value, 0);
  const lowStock = inventory.filter((i: any) => i.status === "Low Stock").length;

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    addItem.mutate(
      { sku: fd.get("sku") as string, product: fd.get("product") as string, stock: Number(fd.get("stock")), warehouse: fd.get("warehouse") as string, value: Number(fd.get("value")) },
      { onSuccess: () => { setAddOpen(false); toast.success("Item added to inventory"); } }
    );
  };

  const handleExport = () => {
    downloadCSV("inventory_export.csv", ["SKU", "Product", "Stock", "Warehouse", "Value", "Status"], inventory.map((i: any) => [i.sku, i.product, i.stock, i.warehouse, i.value, i.status]));
    toast.success("Inventory exported as CSV");
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Stock levels, warehouse utilization and replenishment."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Inventory" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-1.5" />Export</Button>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Add item</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Inventory Item</DialogTitle></DialogHeader>
                <form onSubmit={handleAdd} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>SKU</Label><Input name="sku" placeholder="SKU-A1400" required className="mt-1" /></div>
                    <div><Label>Warehouse</Label><Input name="warehouse" placeholder="Rotterdam DC" required className="mt-1" /></div>
                  </div>
                  <div><Label>Product Name</Label><Input name="product" required className="mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Stock Quantity</Label><Input name="stock" type="number" required className="mt-1" /></div>
                    <div><Label>Value ($)</Label><Input name="value" type="number" required className="mt-1" /></div>
                  </div>
                  <Button type="submit" className="w-full" disabled={addItem.isPending}>{addItem.isPending ? "Adding..." : "Add Item"}</Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Total Items (SKUs)" value={String(inventory.length || "4,128")} delta={1.4} icon={<Boxes className="h-4 w-4" />} />
        <KpiCard label="Low Stock" value={String(lowStock || 42)} delta={6} icon={<AlertTriangle className="h-4 w-4" />} accent="warning" />
        <KpiCard label="Inventory Value" value={fmtCurrency(totalValue || 2_140_900)} delta={-1.4} icon={<DollarSign className="h-4 w-4" />} />
        <KpiCard label="Warehouses" value="4" icon={<Warehouse className="h-4 w-4" />} accent="success" />
      </div>

      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">Inventory Items</TabsTrigger>
          <TabsTrigger value="warehouse">Warehouse View</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="mt-5">
          <SectionCard title="Inventory" action={<div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search SKU..." className="pl-8 h-8 w-48" /></div>}>
            {isLoading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>SKU</TableHead><TableHead>Product</TableHead>
                <TableHead className="text-right">Stock</TableHead><TableHead>Warehouse</TableHead>
                <TableHead className="text-right">Value</TableHead><TableHead>Status</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {inventory.map((it: any) => (
                  <TableRow key={it.sku}>
                    <TableCell className="font-mono text-xs">{it.sku}</TableCell>
                    <TableCell className="font-medium text-sm">{it.product}</TableCell>
                    <TableCell className="text-right tabular-nums">{it.stock.toLocaleString()}</TableCell>
                    <TableCell className="text-sm">{it.warehouse}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(it.value)}</TableCell>
                    <TableCell><StatusPill status={it.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="warehouse" className="mt-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {warehouses.map((w) => (
              <SectionCard key={w.name} title={w.name} subtitle={`${w.items.toLocaleString()} items`}>
                <div className="flex flex-col items-center">
                  <div className="relative h-32 w-32">
                    <svg className="-rotate-90 h-full w-full" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
                      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(w.util / 100) * 264} 264`} className={w.util > 85 ? "text-destructive" : w.util > 65 ? "text-warning" : "text-success"} />
                    </svg>
                    <div className="absolute inset-0 grid place-items-center"><div className="text-center"><div className="text-2xl font-semibold tabular-nums">{w.util}%</div><div className="text-[10px] text-muted-foreground uppercase tracking-wider">Utilization</div></div></div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-8 gap-0.5">
                  {Array.from({ length: 32 }).map((_, i) => {
                    const filled = i < (w.util / 100) * 32;
                    return <div key={i} className={`h-3 rounded-sm ${filled ? (w.util > 85 ? "bg-destructive/70" : w.util > 65 ? "bg-warning/70" : "bg-success/70") : "bg-muted"}`} />;
                  })}
                </div>
              </SectionCard>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
