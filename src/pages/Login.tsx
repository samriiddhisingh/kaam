import { AlertCircle, ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/form";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { demoCredentials } from "../lib/demoAuth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { user, loading, mode, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  if (loading) return <div className="min-h-screen bg-canvas" />;
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setFormError("");
    try {
      await signIn(email.trim(), password);
      toast.success("Welcome back", "Your workspace is ready.");
      navigate(from, { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not sign you in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setDemoLoading(true);
    setFormError("");
    try {
      await signIn(demoCredentials.email, demoCredentials.password);
      toast.success("Demo workspace opened", "All records here are sample data.");
      navigate("/app", { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not open the demo workspace.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="animate-rise">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.02em] text-ink">Log in to KAAM</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Pick up where you left off — students, fees and today's classes are waiting.
        </p>

        {mode === "demo" && (
          <div className="mt-6 rounded-xl border border-amber-200/70 bg-warn-light/70 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-warn">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Demo mode
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-600">
              Supabase isn't configured, so accounts and records are stored in this browser.
              Explore the prepared workspace with sample data.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 w-full"
              onClick={() => void handleDemoLogin()}
              loading={demoLoading}
            >
              Continue with demo account
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <p className="mt-2 text-center text-[11px] text-ink-400">
              {demoCredentials.email} · {demoCredentials.password}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {formError && (
            <div
              className="flex items-start gap-2 rounded-xl border border-red-200/70 bg-danger-light px-3.5 py-2.5 text-[13px] text-danger"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {formError}
            </div>
          )}

          <Field label="Email address" htmlFor="email" error={errors.email} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              invalid={Boolean(errors.email)}
            />
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password} required>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                invalid={Boolean(errors.password)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-[13px] font-medium text-accent-700 underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-[13px] text-ink-500">
          New to KAAM?{" "}
          <Link
            to="/signup"
            className="font-semibold text-ink underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
