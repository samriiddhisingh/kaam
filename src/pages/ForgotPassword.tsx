import { AlertCircle, ArrowLeft, CheckCircle2, MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field, Input } from "../components/ui/form";
import { useAuth } from "../context/AuthContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const { mode, requestPasswordReset, resetDemoPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "sent" | "done">("request");
  const [submitting, setSubmitting] = useState(false);

  async function handleRequest(event: FormEvent) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError("");
    setError("");
    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setStep(mode === "demo" ? "reset" : "sent");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not send the link.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await resetDemoPassword(email.trim(), password);
      setStep("done");
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Could not update the password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="animate-rise">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to login
        </Link>

        {step === "request" && (
          <>
            <p className="eyebrow mt-7">Account recovery</p>
            <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Forgot your password?
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Enter the email you registered with.{" "}
              {mode === "demo"
                ? "In demo mode you can set a new password right here."
                : "We'll email you a secure reset link."}
            </p>

            <form onSubmit={handleRequest} className="mt-6 space-y-4" noValidate>
              {error && (
                <div
                  className="flex items-start gap-2 rounded-xl border border-red-200/70 bg-danger-light px-3.5 py-2.5 text-[13px] text-danger"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {error}
                </div>
              )}
              <Field label="Email address" htmlFor="resetEmail" error={emailError} required>
                <Input
                  id="resetEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  invalid={Boolean(emailError)}
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" loading={submitting}>
                {mode === "demo" ? "Continue" : "Send reset link"}
              </Button>
            </form>
          </>
        )}

        {step === "reset" && (
          <>
            <p className="eyebrow mt-7">Demo mode</p>
            <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.02em] text-ink">
              Set a new password
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Demo accounts are stored in this browser, so you can reset the password locally. No
              email is sent.
            </p>

            <form onSubmit={handleReset} className="mt-6 space-y-4" noValidate>
              {error && (
                <div
                  className="flex items-start gap-2 rounded-xl border border-red-200/70 bg-danger-light px-3.5 py-2.5 text-[13px] text-danger"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {error}
                </div>
              )}
              <Field label="Account email" htmlFor="resetEmailReadonly">
                <Input id="resetEmailReadonly" value={email} readOnly className="bg-linen/60" />
              </Field>
              <Field label="New password" htmlFor="newPassword" hint="At least 8 characters." required>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="New password"
                />
              </Field>
              <Field label="Confirm new password" htmlFor="confirmNewPassword" required>
                <Input
                  id="confirmNewPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat new password"
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" loading={submitting}>
                Update password
              </Button>
            </form>
          </>
        )}

        {step === "sent" && (
          <div className="mt-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent-700">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-[26px] font-semibold tracking-[-0.02em] text-ink">
              Reset link sent
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Check <strong className="text-ink">{email}</strong> for a link to reset your password.
              The link expires shortly for your security.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-flex text-[13px] font-semibold text-accent-700 underline-offset-4 hover:underline"
            >
              Back to login
            </Link>
          </div>
        )}

        {step === "done" && (
          <div className="mt-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent-700">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-[26px] font-semibold tracking-[-0.02em] text-ink">
              Password updated
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              You can now log in with your new password.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-ink px-5 text-sm font-medium text-white hover:bg-ink-700"
            >
              Continue to login
            </Link>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
