"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/design-system/button";
import { TextField } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";

const schema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });
type Input = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Input>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });

  const onSubmit = async (_values: Input) => {
    await new Promise((r) => setTimeout(r, 700));
    setDone(true);
    toast.success("Password updated");
  };

  if (done) {
    return (
      <div className="rounded-card bg-white p-8 text-center shadow-2">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-100">
          <CheckCircle2 className="size-9 text-success-600" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Password updated</h1>
        <p className="mt-2 text-sm text-steel-500">
          Demo mode: the reset was simulated. With the API connected, your new password takes effect immediately and all other sessions are logged out.
        </p>
        <ButtonLink href="/login" size="lg" className="mt-6 w-full">Log In with New Password</ButtonLink>
      </div>
    );
  }

  return (
    <div className="rounded-card bg-white p-7 shadow-2 sm:p-8">
      <span className="flex size-12 items-center justify-center rounded-input bg-sea-100">
        <Lock className="size-6 text-sea-500" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Choose a new password</h1>
      <p className="mt-1 text-sm text-steel-500">At least 8 characters. All other sessions will be logged out.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <Alert tone="info">Demo mode: this reset is simulated in your browser.</Alert>
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.password?.message}
          {...register("password")}
        />
        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirm?.message}
          {...register("confirm")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Update Password</Button>
      </form>
      <p className="mt-6 text-center text-sm text-steel-500">
        <Link href="/login" className="font-bold text-sea-500 underline-offset-2 hover:underline">Back to login</Link>
      </p>
    </div>
  );
}