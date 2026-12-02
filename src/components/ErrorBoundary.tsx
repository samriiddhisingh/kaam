import { Component, type ErrorInfo, type ReactNode } from "react";
import { Logo } from "./Logo";
import { buttonStyles } from "./ui/Button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  detail?: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, detail: `${error.message}\n${error.stack ?? ""}` };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("KAAM crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-canvas px-6 text-center">
        <Logo />
        <div>
          <h1 className="text-xl font-semibold text-ink">Something went wrong</h1>
          <p className="mt-1.5 max-w-md text-sm text-ink-500">
            The page hit an unexpected error. Your saved records are safe — reload to try again.
          </p>
          {import.meta.env.DEV && this.state.detail && (
            <pre className="mt-4 max-w-2xl overflow-auto rounded-lg bg-linen p-3 text-left text-[11px] text-ink-600">
              {this.state.detail}
            </pre>
          )}
        </div>
        <button
          type="button"
          className={buttonStyles()}
          onClick={() => {
            this.setState({ hasError: false });
            window.location.assign("/app");
          }}
        >
          Reload workspace
        </button>
      </div>
    );
  }
}
