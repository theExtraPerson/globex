"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogIn, ServerOff, ShieldCheck } from "lucide-react";
import { staffLogin } from "@/app/actions";
import { adminStore, DEMO_ADMIN } from "@/lib/admin-store";
import { useDemoMode } from "@/components/demo-banner";
import { Button, TextField } from "@globex/ui";

export default function LoginPage() {
  const router = useRouter();
  const demoMode = useDemoMode();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Hybrid BFF: Server Action → NestJS (real auth), demo fallback below.
      const res = await staffLogin(new FormData(e.target as HTMLFormElement));
      if (res.ok) {
        adminStore.login(res.email, "");
        router.replace("/dashboard");
        return;
      }
      if (res.demo) {
        // Honest offline fallback — labelled in the UI.
        const demo = adminStore.login(email || DEMO_ADMIN.email, password);
        if (demo.ok) {
          toast.warning("Demo mode", { description: "API unreachable — signed into the local demo console." });
          router.replace("/dashboard");
          return;
        }
        setError(demo.error);
        return;
      }
      setError(res.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-navy-900 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <span className="mx-auto flex size-12 items-center justify-center rounded-card bg-brand-500 text-lg font-extrabold">GX</span>
          <h1 className="mt-4 text-2xl font-extrabold">Globex Ops Console</h1>
          <p className="mt-1 text-sm text-white/70">Staff access only. All actions are audited.</p>
        </div>

        <form onSubmit={submit} className="rounded-card bg-white p-6 shadow-3 sm:p-8">
          {demoMode && (
            <div className="mb-4 flex items-start gap-2 rounded-input bg-warning-100 p-3 text-xs font-bold text-warning-600">
              <ServerOff className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>NestJS API is unreachable — the console will run on sample operations data.</span>
            </div>
          )}
          <TextField
            label="Work email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ops@globex.ug"
          />
          <div className="mt-4">
            <TextField
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error && (
            <p className="mt-3 rounded-input bg-danger-100 p-3 text-xs font-bold text-danger-600" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" loading={busy} className="mt-5 w-full">
            <LogIn className="size-4" aria-hidden /> Sign in to console
          </Button>

          {demoMode && (
            <div className="mt-6 border-t border-steel-100 pt-4">
              <p className="text-xs text-steel-500">Demo staff account (API offline)</p>
              <button
                type="button"
                onClick={() => {
                  setEmail(DEMO_ADMIN.email);
                  setPassword(DEMO_ADMIN.password);
                }}
                className="mt-1 text-xs font-bold text-brand-600 hover:underline"
              >
                Fill demo credentials — {DEMO_ADMIN.email}
              </button>
            </div>
          )}
        </form>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-white/50">
          <ShieldCheck className="size-3.5" aria-hidden /> RBAC enforced by role — actions beyond your role are hidden and blocked.
        </p>
      </div>
    </main>
  );
}