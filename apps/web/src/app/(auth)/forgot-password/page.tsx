"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, Mail, MailCheck } from "lucide-react";
import { Button, ButtonLink } from "@/design-system/button";
import { TextField } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";

const schema = z.object({ email: z.string().email("Enter a valid email") });
type Input = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Input>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = async (values: Input) => {
    // Same response whether or not the account exists — no account enumeration.
    await new Promise((r) => setTimeout(r, 700));
    setSentTo(values.email);
  };

  if (sentTo) {
    return (
      <div className="rounded-card bg-white p-8 text-center shadow-2">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-sea-100">
          <MailCheck className="size-9 text-sea-500" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Check your email</h1>
        <p className="mt-2 text-sm text-steel-500">
          If an account exists for <strong className="text-navy-900">{sentTo}</strong>, a reset link is on its way. It expires in 30 minutes.
        </p>
        <Alert tone="info" className="mt-5 text-left">
          Demo mode: no email is sent. Continue to the reset screen to simulate the flow.
        </Alert>
        <ButtonLink href="/reset-password" className="mt-5 w-full">Continue to Reset (demo)</ButtonLink>
        <Link href="/login" className="mt-4 inline-block text-sm font-bold text-sea-500 underline-offset-2 hover:underline">Back to login</Link>
      </div>
    );
  }

  return (
    <div className="rounded-card bg-white p-7 shadow-2 sm:p-8">
      <span className="flex size-12 items-center justify-center rounded-input bg-sea-100">
        <KeyRound className="size-6 text-sea-500" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Forgot password?</h1>
      <p className="mt-1 text-sm text-steel-500">Enter your account email and we will send a reset link valid for 30 minutes.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          icon={<Mail className="size-4" aria-hidden />}
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Send Reset Link</Button>
      </form>
      <p className="mt-6 text-center text-sm text-steel-500">
        Remembered it? <Link href="/login" className="font-bold text-brand-600 underline-offset-2 hover:underline">Log in</Link>
      </p>
    </div>
  );
}