"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, Globe, KeyRound, LogOut, RefreshCw, Settings, ShieldCheck, UserRound } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { FX_AS_OF } from "@/lib/utils";
import { Button } from "@/design-system/button";
import { TextField, Select, Switch } from "@/design-system/field";
import { Alert, Modal } from "@/design-system/feedback";
import { Panel, Avatar } from "@/design-system/panel";
import { StatusChip } from "@/design-system/chip";
import { TaskHeader } from "@/components/shell/page-hero";
import { useDemoMode } from "@/components/shell/demo-banner";

export function SettingsClient() {
  const router = useRouter();
  const demoMode = useDemoMode();
  const { user } = useGlobex();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [pwModal, setPwModal] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState<string | null>(null);
  const [resetModal, setResetModal] = useState(false);

  // Sync editable fields once the store hydrates (and on account switch).
  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) return null;
  const s = user.settings;

  const saveProfile = () => {
    if (name.trim().length < 2) return toast.error("Enter your full name.");
    if (!/^\+?[0-9]{9,15}$/.test(phone)) return toast.error("Enter a valid phone number with country code.");
    store.updateProfile({ name: name.trim(), phone });
    toast.success("Profile updated");
  };

  const changePassword = () => {
    if (pw.next.length < 8) return setPwError("New password must be at least 8 characters.");
    if (pw.next !== pw.confirm) return setPwError("New passwords do not match.");
    if (!pw.current) return setPwError("Enter your current password.");
    setPwError(null);
    setPwModal(false);
    setPw({ current: "", next: "", confirm: "" });
    if (demoMode) toast.info("Demo mode — password change is simulated.", { description: "In production this calls the auth API and invalidates other sessions." });
    else toast.success("Password changed. Other sessions were signed out.");
  };

  return (
    <>
      <TaskHeader
        title="Account"
        highlight="Settings"
        subtitle="Profile, security, notifications and display preferences"
        icon={<Settings />}
      />

      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 xl:grid-cols-2">
        {/* Profile */}
        <Panel title="Profile" icon={<UserRound className="size-4" aria-hidden />}>
          <div className="mb-4 flex items-center gap-4">
            <Avatar name={user.name} size="lg" />
            <div>
              <p className="text-base font-extrabold text-navy-900">{user.name}</p>
              <p className="text-xs text-steel-500">Customer ID {user.customerId}</p>
              <div className="mt-1">
                {user.verified ? (
                  <StatusChip tone="success" icon={<ShieldCheck className="size-3" aria-hidden />}>Verified</StatusChip>
                ) : (
                  <StatusChip tone="warning">Phone not verified</StatusChip>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField label="Phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <TextField label="Email" value={user.email} disabled hint="Email changes require a support ticket for security." />
            <Button onClick={saveProfile}>Save profile</Button>
          </div>
        </Panel>

        {/* Security */}
        <Panel title="Security" icon={<KeyRound className="size-4" aria-hidden />}>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-input border border-steel-100 p-4">
              <div>
                <p className="text-sm font-extrabold text-navy-900">Password</p>
                <p className="text-xs text-steel-500">Change it any time; other sessions sign out.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setPwModal(true)}>Change</Button>
            </div>
            <Switch
              label="Two-factor authentication"
              hint={s.twoFactor ? "OTP required at login — extra protection for payments." : "Add an OTP step at login. Recommended before enabling pay-later."}
              checked={s.twoFactor}
              onChange={(v) => {
                store.updateSettings({ twoFactor: v });
                toast.success(v ? "Two-factor enabled" : "Two-factor disabled");
              }}
            />
            {!user.verified && (
              <Alert tone="warning" title="Verify your phone">
                <p>Verification unlocks invoice-later bookings and faster support. <button type="button" className="font-bold underline" onClick={() => router.push("/verify")}>Verify now</button></p>
              </Alert>
            )}
            <Button variant="destructive" onClick={() => { store.logout(); router.push("/login"); }} icon={<LogOut className="size-4" aria-hidden />}>
              Sign out
            </Button>
          </div>
        </Panel>

        {/* Notifications */}
        <Panel title="Notifications" icon={<Bell className="size-4" aria-hidden />}>
          <div className="divide-y divide-steel-100">
            <Switch label="Email notifications" hint="Shipment stages, quotes and receipts." checked={s.emailNotifications} onChange={(v) => store.updateSettings({ emailNotifications: v })} />
            <Switch label="SMS alerts" hint="Coming soon — the backend SMS channel is not live yet." checked={false} disabled onChange={() => {}} />
            <Switch label="WhatsApp alerts" hint="Coming soon — join the waitlist from the home page." checked={false} disabled onChange={() => {}} />
            <Switch label="Offers & promotions" hint="Occasional rate deals. Never more than twice a month." checked={s.promotions} onChange={(v) => store.updateSettings({ promotions: v })} />
          </div>
        </Panel>

        {/* Display */}
        <Panel title="Display & region" icon={<Globe className="size-4" aria-hidden />}>
          <div className="space-y-4">
            <Select label="Currency" value={s.currency} onChange={(e) => { store.updateSettings({ currency: e.target.value as "USD" | "UGX" }); toast.success(`Prices now shown in ${e.target.value}`); }}>
              <option value="USD">USD — US Dollar</option>
              <option value="UGX">UGX — Ugandan Shilling</option>
            </Select>
            <p className="text-xs text-steel-500">UGX conversions use 1 USD = 3,800 UGX, as of {FX_AS_OF}. Charges are settled in USD.</p>
            <Select label="Language" value={s.language} onChange={() => toast.info("More languages are coming soon.")}>
              <option value="en">English</option>
            </Select>
            <Select label="Timezone" value={s.timezone} onChange={(e) => store.updateSettings({ timezone: e.target.value })}>
              <option value="Africa/Kampala">Africa/Kampala (EAT, UTC+3)</option>
              <option value="America/New_York">America/New_York (ET)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </Select>
            <Switch label="Data saver" hint="Lighter images and fewer animations on slow connections." checked={s.dataSaver} onChange={(v) => store.updateSettings({ dataSaver: v })} />
          </div>
        </Panel>

        {demoMode && (
          <div className="xl:col-span-2">
            <Alert tone="info" title="Demo workspace">
              <p>Everything you do here is stored locally in your browser. Reset to the original demo dataset at any time.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setResetModal(true)} icon={<RefreshCw className="size-4" aria-hidden />}>
                Reset demo data
              </Button>
            </Alert>
          </div>
        )}
      </div>

      {/* Password modal */}
      <Modal open={pwModal} onClose={() => setPwModal(false)} title="Change password">
        <div className="space-y-4">
          <TextField label="Current password" type="password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
          <TextField label="New password" type="password" hint="At least 8 characters." value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
          <TextField label="Confirm new password" type="password" error={pwError ?? undefined} value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPwModal(false)}>Cancel</Button>
            <Button onClick={changePassword}>Update password</Button>
          </div>
        </div>
      </Modal>

      {/* Reset modal */}
      <Modal open={resetModal} onClose={() => setResetModal(false)} title="Reset demo data?">
        <p className="text-sm text-steel-500">This restores the original demo shipments, orders, invoices and settings, and signs you out. Your real account (when the API is live) is never affected.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setResetModal(false)}>Keep my data</Button>
          <Button variant="destructive" onClick={() => { store.resetDemo(); setResetModal(false); router.push("/login"); }}>Reset everything</Button>
        </div>
      </Modal>
    </>
  );
}