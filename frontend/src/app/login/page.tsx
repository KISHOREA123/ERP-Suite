"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Mail, Lock, ArrowRight, Sparkles, ShieldCheck, Zap,
  KeyRound, FileCode, CheckCircle, Smartphone, Key, ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { loginAuth } from "@/lib/api-client";
import { toast } from "sonner";

// Validation schemas using Zod
const credentialsSchema = z.object({
  email: z.string().email("Please enter a valid work email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

const oidcSchema = z.object({
  providerUrl: z.string().url("Please enter a valid provider discovery URL"),
  clientId: z.string().min(3, "Client ID is required"),
  clientSecret: z.string().optional(),
});

const samlSchema = z.object({
  idpEntityId: z.string().min(3, "Entity ID is required"),
  ssoServiceUrl: z.string().url("Please enter a valid SAML endpoint URL"),
});

export default function Login() {
  const router = useRouter();
  const [stage, setStage] = useState<"login" | "mfa">("login");
  const [mfaType, setMfaType] = useState<"totp" | "sms" | "backup">("totp");
  const [totpCode, setTotpCode] = useState("");
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authType, setAuthType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Hook forms
  const credentialsForm = useForm({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: "ethan@amdox.com", password: "demopassword" },
  });

  const oidcForm = useForm({
    resolver: zodResolver(oidcSchema),
    defaultValues: { providerUrl: "https://auth.okta.com/oauth2/default", clientId: "amdox_erp_app" },
  });

  const samlForm = useForm({
    resolver: zodResolver(samlSchema),
    defaultValues: { idpEntityId: "urn:amdox:idp:shibboleth", ssoServiceUrl: "https://sso.amdox.com/idp/profile/SAML2/Redirect/SSO" },
  });

  // Submission handlers that call backend then route to MFA
  const onCredentialsSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await loginAuth({ email: data.email, type: "credentials" });
      setAuthEmail(data.email);
      setAuthType("credentials");
      setStage("mfa");
      toast.success("Credentials verified. Complete MFA.");
    } catch (err: any) {
      toast.error(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const onOidcSubmit = async () => {
    setIsLoading(true);
    try {
      await loginAuth({ email: "sso-user@company.com", type: "oidc" });
      setAuthEmail("sso-user@company.com");
      setAuthType("oidc");
      setStage("mfa");
      toast.success("OIDC handshake complete. Complete MFA.");
    } catch (err: any) {
      toast.error(err.message || "OIDC authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const onSamlSubmit = async () => {
    setIsLoading(true);
    try {
      await loginAuth({ email: "saml-user@company.com", type: "saml" });
      setAuthEmail("saml-user@company.com");
      setAuthType("saml");
      setStage("mfa");
      toast.success("SAML assertion verified. Complete MFA.");
    } catch (err: any) {
      toast.error(err.message || "SAML authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.length >= 6) {
      setIsLoading(true);
      try {
        await loginAuth({ email: authEmail, type: authType, mfaCode: totpCode });
        setVerificationSuccess(true);
        // Set a session cookie
        document.cookie = `erp_session=${authEmail};path=/;max-age=${30 * 24 * 60 * 60}`;
        toast.success("MFA verification passed!");
        setTimeout(() => router.push("/"), 1200);
      } catch (err: any) {
        toast.error(err.message || "MFA verification failed");
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (stage === "mfa") {
    return (
      <div className="min-h-screen grid lg:grid-cols-2 bg-background">
        {/* Brand Side Panel */}
        <div className="hidden lg:flex relative flex-col justify-between p-12 text-white gradient-primary overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
          <div className="relative flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/15 backdrop-blur font-bold text-lg">A</div>
            <div>
              <div className="font-semibold">Amdox ERP</div>
              <div className="text-xs text-white/70">Multi-Factor Security</div>
            </div>
          </div>
          <div className="relative space-y-6 max-w-md">
            <h2 className="text-3xl font-semibold tracking-tight leading-tight">Secure Vault Protection</h2>
            <p className="text-white/80">Every session is protected by military-grade multi-factor authentication, including time-based OTP and hardware key triggers.</p>
          </div>
          <div className="relative text-xs text-white/60">SOC 2 Type II compliant cloud network environment.</div>
        </div>

        {/* Verification Screen */}
        <div className="flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-sm space-y-6">
            <div className="text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Security Verification</h1>
              <p className="text-sm text-muted-foreground mt-1">Select a verification option to complete your login.</p>
            </div>

            <div className="flex rounded-md border border-border p-1 bg-muted/30">
              <button onClick={() => setMfaType("totp")} className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${mfaType === "totp" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground"}`}>Authenticator App</button>
              <button onClick={() => setMfaType("sms")} className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${mfaType === "sms" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground"}`}>SMS Code</button>
              <button onClick={() => setMfaType("backup")} className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${mfaType === "backup" ? "bg-card shadow-xs text-foreground" : "text-muted-foreground"}`}>Backup Keys</button>
            </div>

            {verificationSuccess ? (
              <div className="p-4 rounded-lg bg-success/15 border border-success/30 text-success text-center space-y-2">
                <CheckCircle className="h-8 w-8 mx-auto animate-bounce" />
                <div className="text-sm font-semibold">MFA Verification Passed</div>
                <div className="text-xs">Authenticating and loading secure environment...</div>
              </div>
            ) : (
              <form onSubmit={handleVerifyMfa} className="space-y-4">
                {mfaType === "totp" && (
                  <div className="space-y-3">
                    <Label htmlFor="totp">Enter 6-Digit Authenticator Code</Label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input id="totp" placeholder="000 000" maxLength={6} value={totpCode} onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))} className="pl-9 text-center tracking-widest text-lg font-semibold" required />
                    </div>
                    <p className="text-xs text-muted-foreground text-center">Open your Google Authenticator or Microsoft Authenticator app to copy the current code.</p>
                  </div>
                )}
                {mfaType === "sms" && (
                  <div className="space-y-3">
                    <Label htmlFor="sms">SMS Code sent to +1 (•••) •••-4284</Label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input id="sms" placeholder="000 000" maxLength={6} value={totpCode} onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))} className="pl-9 text-center tracking-widest text-lg font-semibold" required />
                    </div>
                    <button type="button" className="text-xs text-primary hover:underline block mx-auto cursor-pointer" onClick={() => toast.success("SMS code resent")}>Resend SMS Code</button>
                  </div>
                )}
                {mfaType === "backup" && (
                  <div className="space-y-3">
                    <Label htmlFor="backup">Verification Recovery Key</Label>
                    <div className="relative">
                      <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input id="backup" type="password" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" value={totpCode} onChange={(e) => setTotpCode(e.target.value)} className="pl-9 font-mono" required />
                    </div>
                    <p className="text-xs text-muted-foreground">Provide the emergency 20-character recovery key saved during your registration setup.</p>
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={totpCode.length < 6 || isLoading}>
                  {isLoading ? "Verifying..." : "Verify & Sign in"} <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
                <button type="button" onClick={() => { setStage("login"); setTotpCode(""); }} className="w-full text-xs text-muted-foreground hover:text-foreground text-center border border-transparent py-1 cursor-pointer">Back to login choices</button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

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
          <h2 className="text-3xl font-semibold tracking-tight leading-tight">The Next-Generation Cloud ERP Suite for Enterprise Operations.</h2>
          <p className="text-white/80">Unified authentication options supporting OAuth/OIDC protocols and SAML federation keys for secure single sign-on.</p>
          <div className="space-y-3 pt-4">
            {[
              { icon: Sparkles, t: "Predictive forecasting powered by ECharts" },
              { icon: ShieldCheck, t: "Enterprise SSO with OIDC & SAML 2.0" },
              { icon: Zap, t: "Multi-factor authentication integration" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="grid h-8 w-8 place-items-center rounded-md bg-white/15"><f.icon className="h-4 w-4" /></div>
                {f.t}
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/60">Trusted by 4,200+ enterprises across 60 countries</div>
      </div>

      {/* Forms Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-lg gradient-primary text-white font-bold">A</div>
            <div className="font-semibold">Amdox ERP</div>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Enterprise Login</h1>
            <p className="text-sm text-muted-foreground mt-1">Select your preferred login method.</p>
          </div>

          <Tabs defaultValue="credentials">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="credentials">Standard</TabsTrigger>
              <TabsTrigger value="oidc">OIDC SSO</TabsTrigger>
              <TabsTrigger value="saml">SAML SSO</TabsTrigger>
            </TabsList>

            <TabsContent value="credentials" className="mt-4">
              <form onSubmit={credentialsForm.handleSubmit(onCredentialsSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="email">Work Email</Label>
                  <div className="relative mt-1.5"><Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="email" type="email" placeholder="you@company.com" className="pl-9" {...credentialsForm.register("email")} /></div>
                  {credentialsForm.formState.errors.email && <p className="text-xs text-destructive mt-1">{credentialsForm.formState.errors.email.message}</p>}
                </div>
                <div>
                  <div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><button type="button" className="text-xs text-primary hover:underline cursor-pointer" onClick={() => toast("Password reset email sent")}>Forgot password?</button></div>
                  <div className="relative mt-1.5"><Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="password" type="password" placeholder="••••••••" className="pl-9" {...credentialsForm.register("password")} /></div>
                  {credentialsForm.formState.errors.password && <p className="text-xs text-destructive mt-1">{credentialsForm.formState.errors.password.message}</p>}
                </div>
                <div className="flex items-center gap-2"><Checkbox id="remember" defaultChecked /><Label htmlFor="remember" className="text-sm font-normal cursor-pointer">Remember device for 30 days</Label></div>
                <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>{isLoading ? "Authenticating..." : "Request MFA Verification"} <ArrowRight className="h-4 w-4 ml-1.5" /></Button>
              </form>
            </TabsContent>

            <TabsContent value="oidc" className="mt-4">
              <form onSubmit={oidcForm.handleSubmit(onOidcSubmit)} className="space-y-4">
                <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 flex gap-2 text-xs text-primary mb-2">
                  <KeyRound className="h-4 w-4 shrink-0 mt-0.5" />
                  <div><span className="font-semibold">OpenID Connect (OIDC) Mode</span><p className="text-muted-foreground mt-0.5">Use Okta, Auth0, or PingIdentity federation credentials.</p></div>
                </div>
                <div><Label htmlFor="providerUrl">SSO Provider Discovery URL</Label><Input id="providerUrl" placeholder="https://auth.company.com/.well-known/openid-configuration" className="mt-1.5" {...oidcForm.register("providerUrl")} />{oidcForm.formState.errors.providerUrl && <p className="text-xs text-destructive mt-1">{oidcForm.formState.errors.providerUrl.message}</p>}</div>
                <div><Label htmlFor="clientId">OAuth Client ID</Label><Input id="clientId" placeholder="client_xxxxxxxxx" className="mt-1.5" {...oidcForm.register("clientId")} />{oidcForm.formState.errors.clientId && <p className="text-xs text-destructive mt-1">{oidcForm.formState.errors.clientId.message}</p>}</div>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground p-1 border border-dashed border-border rounded">
                  <div className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-success" /> Scope: openid</div>
                  <div className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-success" /> Scope: profile</div>
                  <div className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-success" /> Scope: email</div>
                  <div className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-success" /> Flow: Authorization PKCE</div>
                </div>
                <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>{isLoading ? "Authenticating..." : "Authenticate via OIDC"} <ArrowRight className="h-4 w-4 ml-1.5" /></Button>
              </form>
            </TabsContent>

            <TabsContent value="saml" className="mt-4">
              <form onSubmit={samlForm.handleSubmit(onSamlSubmit)} className="space-y-4">
                <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 flex gap-2 text-xs text-primary mb-2">
                  <FileCode className="h-4 w-4 shrink-0 mt-0.5" />
                  <div><span className="font-semibold">SAML 2.0 WebSSO Federation</span><p className="text-muted-foreground mt-0.5">Use Active Directory (ADFS) or Azure AD SSO mapping.</p></div>
                </div>
                <div><Label htmlFor="idpEntityId">Identity Provider (IdP) Entity ID</Label><Input id="idpEntityId" placeholder="urn:company:idp:entity" className="mt-1.5" {...samlForm.register("idpEntityId")} />{samlForm.formState.errors.idpEntityId && <p className="text-xs text-destructive mt-1">{samlForm.formState.errors.idpEntityId.message}</p>}</div>
                <div><Label htmlFor="ssoServiceUrl">Single Sign-On Service URL (HTTP-Redirect)</Label><Input id="ssoServiceUrl" placeholder="https://company.sso.com/saml2/sso" className="mt-1.5" {...samlForm.register("ssoServiceUrl")} />{samlForm.formState.errors.ssoServiceUrl && <p className="text-xs text-destructive mt-1">{samlForm.formState.errors.ssoServiceUrl.message}</p>}</div>
                <div className="space-y-1">
                  <Label>Identity Metadata XML File Upload (Optional)</Label>
                  <div className="border border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors" onClick={() => toast("File upload coming soon")}>
                    <FileCode className="h-6 w-6 text-muted-foreground mx-auto mb-1.5" /><span className="text-xs font-medium text-foreground">Upload metadata.xml file</span><p className="text-[10px] text-muted-foreground mt-0.5">Or drag and drop your XML schema directly here</p>
                  </div>
                </div>
                <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>{isLoading ? "Authenticating..." : "Authenticate via SAML"} <ArrowRight className="h-4 w-4 ml-1.5" /></Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="mt-6 text-sm text-center text-muted-foreground">
            New to Amdox? <Link href="/register" className="text-primary font-medium hover:underline">Create company workspace</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
