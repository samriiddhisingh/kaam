import {
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../ui/Toast";
import { cn } from "../../lib/utils";
import { Logo } from "../Logo";
import { Avatar } from "../ui/feedback";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/students", label: "Students", icon: Users },
  { to: "/app/attendance", label: "Attendance", icon: ClipboardCheck },
  { to: "/app/fees", label: "Fees", icon: Wallet },
  { to: "/app/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/app/assistant", label: "AI Assistant", icon: Sparkles },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, mode, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out", "See you soon.");
    navigate("/", { replace: true });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-1">
        <Link
          to="/app"
          onClick={onNavigate}
          className="inline-flex items-center rounded-lg"
          aria-label="KAAM dashboard"
        >
          <Logo />
        </Link>
        <div className="mt-3 flex">
          {mode === "demo" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-warn-light px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-warn">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              Demo · sample data
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent-light px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-accent-700">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Supabase connected
            </span>
          )}
        </div>
      </div>

      <nav aria-label="Main navigation" className="mt-7 flex-1">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
          Workspace
        </p>
        <ul className="mt-2 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-surface text-ink shadow-[0_1px_2px_rgba(12,27,42,0.05)] ring-1 ring-line"
                      : "text-ink-500 hover:bg-surface/70 hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-accent-700" : "text-ink-400 group-hover:text-ink-500",
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <Link
          to="/app/assistant"
          onClick={onNavigate}
          className="mt-6 block rounded-xl border border-accent/15 bg-accent-tint p-3.5 transition-colors hover:border-accent/30 hover:bg-accent-light/70"
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            KAAM Assistant
          </span>
          <span className="mt-1.5 block text-[12px] leading-relaxed text-ink-600">
            Ask about fees, attendance or your day — in Hindi, English or Hinglish.
          </span>
        </Link>
      </nav>

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex items-center gap-2.5 px-1">
          <Avatar name={user?.fullName ?? "Tutor"} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">{user?.fullName}</p>
            <p className="truncate text-[11px] text-ink-400">{user?.businessName}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-linen hover:text-ink"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-[#FCFBF8] px-4 py-5 lg:flex">
        <SidebarContent />
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-2 text-ink-600 transition-colors hover:bg-linen"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/app" className="rounded-lg" aria-label="KAAM dashboard">
              <Logo />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/app/assistant"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-light text-accent-700"
              aria-label="Open AI assistant"
            >
              <Sparkles className="h-4 w-4" />
            </Link>
            <Avatar name={user?.fullName ?? "Tutor"} size="sm" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-8 lg:pt-10">
          <Outlet />
        </main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px] animate-fade"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-y-auto border-r border-line bg-[#FCFBF8] px-4 py-5 shadow-lift"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-2 text-ink-400 hover:bg-linen hover:text-ink"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
