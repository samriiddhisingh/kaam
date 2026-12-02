import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/form";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Errors {
  fullName?: string;
  businessName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function Signup() {
  const { user, loading, mode, signUp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  if (loading) return <div className="min-h-screen bg-canvas" />;
  if (user && !needsConfirmation) return <Navigate to="/app" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (fullName.trim().length < 2) nextErrors.fullName = "Enter your full name.";
    if (businessName.trim().length < 2) nextErrors.businessName = "Enter your tuition centre name.";
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setFormError("");
    try {
      const result = await signUp({ fullName, businessName, email, password });
      if (result.needsConfirmation) {
        setNeedsConfirmation(true);
        return;
      }
      toast.success(
        "Workspace created",
        mode === "demo" ? "Sample data is ready to explore." : "Your account is ready.",
      );
      navigate("/app", { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  if (needsConfirmation) {
    return (
      <AuthLayout>
        <div className="animate-rise text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-[26px] font-semibold tracking-[-0.02em] text-ink">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            We sent a confirmation link to <strong className="text-ink">{email}</strong>. Confirm
            your email, then log in to open your workspace.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white hover:bg-ink-700"
          >
            Go to login
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="animate-rise">
        <p className="eyebrow">Get started</p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.02em] text-ink">
          Create your workspace
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Set up your tuition business in minutes. No card required.
        </p>

        {mode === "demo" && (
          <div className="mt-5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[12px] leading-relaxed text-ink-500">
            <span className="font-semibold text-ink">Demo mode.</span> Accounts and records stay in
            this browser. Your new workspace starts with realistic sample data you can edit or clear
            by removing students.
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

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" htmlFor="fullName" error={errors.fullName} required>
              <Input
                id="fullName"
                autoComplete="name"
                placeholder="Riya Sharma"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                invalid={Boolean(errors.fullName)}
              />
            </Field>
            <Field
              label="Tuition centre"
              htmlFor="businessName"
              error={errors.businessName}
              required
            >
              <Input
                id="businessName"
                autoComplete="organization"
                placeholder="Sharma's Learning Hub"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                invalid={Boolean(errors.businessName)}
              />
            </Field>
          </div>

          <Field label="Email address" htmlFor="signupEmail" error={errors.email} required>
            <Input
              id="signupEmail"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              invalid={Boolean(errors.email)}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="signupPassword"
            error={errors.password}
            hint="At least 8 characters."
            required
          >
            <div className="relative">
              <Input
                id="signupPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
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

          <Field
            label="Confirm password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword}
            required
          >
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              invalid={Boolean(errors.confirmPassword)}
            />
          </Field>

          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-[13px] text-ink-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-ink underline decoration-accent/40 decoration-2 underline-offset-4 hover:decoration-accent"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
