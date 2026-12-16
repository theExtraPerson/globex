"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, FlaskConical, Lock, LogIn, Mail } from "lucide-react";
import { toast } from "sonner";
import { LoginSchema } from "@/lib/contracts";
import { store } from "@/lib/store";
import { DEMO_CREDENTIALS } from "@/lib/demo-data";
import { Button } from "@/design-system/button";
import { TextField } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";

type LoginInput = z.infer<typeof LoginSchema>;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setError(null);
    const result = store.login(values.email, values.password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`Welcome back, ${result.user.name.split(" ")[0]}!`);
    router.push(next);
  };

  const fillDemo = () => {
    setValue("email", DEMO_CREDENTIALS.email);
    setValue("password", DEMO_CREDENTIALS.password);
    setError(null);
  };

  return (
    <div className="rounded-card bg-white p-7 shadow-2 sm:p-8">
      <h1 className="text-2xl font-extrabold text-navy-900">Welcome back</h1>
      <p className="mt-1 text-sm text-steel-500">Log in to book, track and manage your shipments.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        {error && <Alert tone="danger" title="Could not log in">{error}</Alert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          icon={<Mail className="size-4" aria-hidden />}
          error={errors.email?.message}
          {...register("email")}
        />
        <div className="relative">
          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            icon={<Lock className="size-4" aria-hidden />}
            error={errors.password?.message}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-[34px] right-3 text-steel-400 hover:text-navy-900"
          >
            {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          </button>
        </div>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs font-bold text-sea-500 underline-offset-2 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} icon={<LogIn className="size-4" aria-hidden />}>
          Log In
        </Button>
      </form>

      <div className="mt-5 rounded-input bg-sea-100 p-4">
        <p className="flex items-center gap-1.5 text-xs font-extrabold text-navy-900">
          <FlaskConical className="size-3.5 text-brand-600" aria-hidden /> Try the demo account
        </p>
        <p className="tnum mt-1 text-xs text-steel-500">{DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}</p>
        <Button variant="outline" size="sm" className="mt-2.5" onClick={fillDemo}>Fill demo credentials</Button>
      </div>

      <p className="mt-6 text-center text-sm text-steel-500">
        New to Globex?{" "}
        <Link href="/register" className="font-bold text-brand-600 underline-offset-2 hover:underline">Create a free account</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}