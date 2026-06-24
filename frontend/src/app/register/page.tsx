"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { registerUser } from "@/lib/api-client";
import { toast } from "sonner";

export default function Register() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await registerUser({
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        name: fd.get("name") as string,
        company: fd.get("company") as string,
      });
      toast.success("Workspace created! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 text-white gradient-primary overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="relative flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/15 backdrop-blur font-bold text-lg">A</div>
          <div><div className="font-semibold">Amdox ERP</div><div className="text-xs text-white/70">Powered by Next.js 15</div></div>
        </div>
        <div className="relative space-y-6 max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight leading-tight">Launch Your Smart Corporate Workspace.</h2>
          <p className="text-white/80">Set up role matrices, connect regional offices, and integrate forecasting in under 5 minutes.</p>
        </div>
        <div className="relative text-xs text-white/60">© 2026 Amdox Technologies Inc. All rights reserved.</div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-lg gradient-primary text-white font-bold">A</div>
            <div className="font-semibold">Amdox ERP</div>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Create Workspace</h1>
            <p className="text-sm text-muted-foreground mt-1">Get started with your company configuration.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="company">Company Name</Label>
              <div className="relative mt-1.5"><Building2 className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="company" name="company" placeholder="Acme Corporation" className="pl-9" required /></div>
            </div>
            <div>
              <Label htmlFor="name">Your Full Name</Label>
              <div className="relative mt-1.5"><User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="name" name="name" placeholder="John Doe" className="pl-9" required /></div>
            </div>
            <div>
              <Label htmlFor="email">Work Email</Label>
              <div className="relative mt-1.5"><Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="email" name="email" type="email" placeholder="you@company.com" className="pl-9" required /></div>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1.5"><Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="password" name="password" type="password" placeholder="••••••••" className="pl-9" required minLength={6} /></div>
            </div>
            <div className="flex items-start gap-2">
              <Checkbox id="terms" required />
              <Label htmlFor="terms" className="text-xs font-normal leading-normal cursor-pointer">
                I agree to the <button type="button" className="text-primary hover:underline cursor-pointer">Terms of Service</button> and <button type="button" className="text-primary hover:underline cursor-pointer">Privacy Policy</button>.
              </Label>
            </div>
            <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
              {isLoading ? "Creating workspace..." : "Register Company"} <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </form>

          <p className="text-sm text-center text-muted-foreground">
            Already have a workspace? <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
