"use client";

import { useState } from "react";
import { Building2, Users, Shield, KeyRound, CreditCard, Palette, Check, Plus, Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { SectionCard } from "@/components/erp/primitives";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useEmployees } from "@/lib/queries";
import { toast } from "sonner";

const ROLES = ["Admin", "Finance Manager", "HR Manager", "Project Lead", "Viewer"];
const PERMS = ["Finance.view", "Finance.write", "HR.view", "HR.write", "Projects.view", "Projects.write", "Admin.users", "Admin.billing"];
const MATRIX: Record<string, boolean[]> = {
  Admin: [true, true, true, true, true, true, true, true],
  "Finance Manager": [true, true, false, false, true, false, false, true],
  "HR Manager": [false, false, true, true, false, false, false, false],
  "Project Lead": [true, false, true, false, true, true, false, false],
  Viewer: [true, false, true, false, true, false, false, false],
};

export default function Admin() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: employees = [] } = useEmployees();

  const handleSaveTenant = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Tenant settings saved successfully");
  };

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Branding settings saved successfully");
  };

  const handleInvite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    toast.success(`Invitation sent to ${fd.get("email")}`);
    setInviteOpen(false);
  };

  return (
    <div>
      <PageHeader title="Administration" subtitle="Tenant, users, roles, permissions and billing." breadcrumbs={[{ label: "Home", to: "/" }, { label: "Administration" }]} />
      <Tabs defaultValue="tenant">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="tenant"><Building2 className="h-4 w-4 mr-1.5" />Tenant</TabsTrigger>
          <TabsTrigger value="users"><Users className="h-4 w-4 mr-1.5" />Users</TabsTrigger>
          <TabsTrigger value="roles"><Shield className="h-4 w-4 mr-1.5" />Roles</TabsTrigger>
          <TabsTrigger value="perms"><KeyRound className="h-4 w-4 mr-1.5" />Permissions</TabsTrigger>
          <TabsTrigger value="billing"><CreditCard className="h-4 w-4 mr-1.5" />Subscription</TabsTrigger>
          <TabsTrigger value="brand"><Palette className="h-4 w-4 mr-1.5" />Branding</TabsTrigger>
        </TabsList>

        <TabsContent value="tenant" className="mt-5">
          <SectionCard title="Tenant Settings">
            <form onSubmit={handleSaveTenant}>
              <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
                <div><Label>Workspace name</Label><Input className="mt-1.5" defaultValue="Cygnus Manufacturing" /></div>
                <div><Label>Workspace URL</Label><Input className="mt-1.5" defaultValue="cygnus.amdox.app" /></div>
                <div><Label>Primary currency</Label><Input className="mt-1.5" defaultValue="USD" /></div>
                <div><Label>Timezone</Label><Input className="mt-1.5" defaultValue="America/New_York" /></div>
                <div className="sm:col-span-2"><Label>Fiscal year start</Label><Input className="mt-1.5" defaultValue="January 1" /></div>
              </div>
              <div className="mt-6"><Button type="submit">Save changes</Button></div>
            </form>
          </SectionCard>
        </TabsContent>

        <TabsContent value="users" className="mt-5">
          <SectionCard title="User Management" subtitle={`${employees.length} users`} action={
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Invite user</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Invite User</DialogTitle></DialogHeader>
                <form onSubmit={handleInvite} className="space-y-3">
                  <div><Label>Email Address</Label><div className="relative mt-1"><Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input name="email" type="email" placeholder="colleague@company.com" required className="pl-9" /></div></div>
                  <div><Label>Role</Label><Input name="role" defaultValue="Viewer" className="mt-1" /></div>
                  <Button type="submit" className="w-full">Send Invitation</Button>
                </form>
              </DialogContent>
            </Dialog>
          }>
            <Table>
              <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Last active</TableHead></TableRow></TableHeader>
              <TableBody>
                {employees.slice(0, 6).map((e: any, i: number) => (
                  <TableRow key={e.id}>
                    <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-[10px] bg-accent">{e.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback></Avatar><div className="font-medium text-sm">{e.name}</div></div></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.email}</TableCell>
                    <TableCell><span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">{ROLES[i % ROLES.length]}</span></TableCell>
                    <TableCell><span className="text-xs">{e.status}</span></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{i + 2} hours ago</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        <TabsContent value="roles" className="mt-5">
          <SectionCard title="Roles" action={<Button size="sm" onClick={() => toast.success("New role creation dialog coming soon")}>New role</Button>}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ROLES.map((r, i) => (
                <div key={r} className="p-4 rounded-lg border border-border">
                  <div className="font-medium text-sm">{r}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{[12, 24, 8, 16, 42][i]} users</div>
                  <div className="text-xs text-muted-foreground mt-2">{MATRIX[r].filter(Boolean).length} of {PERMS.length} permissions</div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="perms" className="mt-5">
          <SectionCard title="Permission Matrix">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium">Permission</th>
                    {ROLES.map((r) => <th key={r} className="text-center px-2 py-2 font-medium text-xs">{r}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {PERMS.map((p, i) => (
                    <tr key={p} className="border-b border-border">
                      <td className="py-2.5 pr-4 font-mono text-xs">{p}</td>
                      {ROLES.map((r) => (
                        <td key={r} className="text-center px-2">
                          {MATRIX[r][i] ? <Check className="h-4 w-4 text-success inline" /> : <span className="text-muted-foreground">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="billing" className="mt-5">
          <SectionCard title="Subscription">
            <div className="p-5 rounded-lg gradient-primary text-white">
              <div className="text-xs uppercase tracking-wider text-white/80">Current plan</div>
              <div className="text-3xl font-semibold mt-1">Enterprise</div>
              <div className="text-sm text-white/80 mt-1">1,284 users · Billed annually</div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div><div className="text-xs text-white/70">Monthly cost</div><div className="text-lg font-semibold">$48,920</div></div>
                <div><div className="text-xs text-white/70">Next invoice</div><div className="text-lg font-semibold">Jul 1, 2026</div></div>
                <div><div className="text-xs text-white/70">Status</div><div className="text-lg font-semibold">Active</div></div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" onClick={() => toast("Plan change request submitted")}>Change plan</Button>
              <Button variant="outline" onClick={() => toast.success("Invoices downloaded")}>Download invoices</Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="brand" className="mt-5">
          <SectionCard title="Company Branding">
            <form onSubmit={handleSaveBranding}>
              <div className="grid sm:grid-cols-2 gap-6">
                <div><Label>Logo</Label><div className="mt-2 h-32 rounded-lg border-2 border-dashed border-border grid place-items-center text-sm text-muted-foreground cursor-pointer hover:border-primary/50 transition-colors" onClick={() => toast("File upload coming soon")}>Drop logo here or click to upload</div></div>
                <div className="space-y-4">
                  <div><Label>Brand color</Label><div className="mt-2 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-primary" /><Input defaultValue="#2563EB" className="font-mono" /></div></div>
                  <div><Label>Accent color</Label><div className="mt-2 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-success" /><Input defaultValue="#22C55E" className="font-mono" /></div></div>
                </div>
              </div>
              <div className="mt-6"><Button type="submit">Save branding</Button></div>
            </form>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
