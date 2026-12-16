"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { RegisterSchema } from "@/lib/contracts";
import { store } from "@/lib/store";
import { Button } from "@/design-system/button";
import { Checkbox, TextField } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";

type RegisterInput = z.infer<typeof RegisterSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [acceptError, setAcceptError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { name: "", email: "", phone: "+256", password: "", confirm: "" },
  });

  const onSubmit = async (values: RegisterInput) => {
    if (!accepted) {
      setAcceptError(true);
      return;
    }
    setError(null);
    const result = store.register({ name: values.name, email: values.email, phone: values.phone, password: values.password });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Account created!", { description: "Verify your phone number to unlock all features." });
    router.push("/verify");
  };

  return (
    <div className="rounded-card bg-white p-7 shadow-2 sm:p-8">
      <h1 className="text-2xl font-extrabold text-navy-900">Create your account</h1>
      <p className="mt-1 text-sm text-steel-500">Free forever. Book shipments, request purchases and track everything in one place.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="danger" title="Could not create account">{error}</Alert>}
        <TextField
          label="Full name"
          autoComplete="name"
          required
          icon={<User className="size-4" aria-hidden />}
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          icon={<Mail className="size-4" aria-hidden />}
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          required
          hint="Ugandan format: +256 7XX XXX XXX. We verify it next."
          icon={<Phone className="size-4" aria-hidden />}
          error={errors.phone?.message}
          {...register("phone")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            icon={<Lock className="size-4" aria-hidden />}
            error={errors.password?.message}
            {...register("password")}
          />
          <TextField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            required
            error={errors.confirm?.message}
            {...register("confirm")}
          />
        </div>
        <div>
          <Checkbox
            label={
              <>
                I accept the{" "}
                <Link href="/terms" className="font-bold text-sea-500 underline-offset-2 hover:underline">Terms of Service</Link> and{" "}
                <Link href="/privacy" className="font-bold text-sea-500 underline-offset-2 hover:underline">Privacy Policy</Link>
              </>
            }
            checked={accepted}
            onChange={(v) => { setAccepted(v); setAcceptError(false); }}
          />
          {acceptError && <p role="alert" className="mt-1.5 text-xs font-semibold text-danger-600">Please accept the terms to continue.</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} icon={<UserPlus className="size-4" aria-hidden />}>
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-steel-500">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-brand-600 underline-offset-2 hover:underline">Log in</Link>
      </p>
    </div>
  );
}