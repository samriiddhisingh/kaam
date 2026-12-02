import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <Link to="/" aria-label="KAAM home" className="rounded-lg">
        <Logo />
      </Link>
      <p className="mt-10 font-display text-6xl text-ink">404</p>
      <h1 className="mt-3 text-xl font-semibold text-ink">This page took a day off</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        The page you're looking for doesn't exist or has moved. Your workspace is still right where
        you left it.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/app"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-medium text-white hover:bg-accent-700"
        >
          Go to dashboard
        </Link>
        <Link
          to="/"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-linen/60"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back home
        </Link>
      </div>
    </div>
  );
}
