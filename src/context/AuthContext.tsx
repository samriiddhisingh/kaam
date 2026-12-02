import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  demoResetPassword,
  demoSignIn,
  demoSignOut,
  demoSignUp,
  ensureDemoAccount,
  readDemoSession,
} from "../lib/demoAuth";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { AppMode, AuthUser } from "../lib/types";

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  businessName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  mode: AppMode;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetDemoPassword: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}

async function userFromSupabase(user: User): Promise<AuthUser> {
  const metadata = user.user_metadata ?? {};
  let fullName = (metadata.full_name as string) || user.email?.split("@")[0] || "Tutor";
  let businessName = (metadata.business_name as string) || "My Tuition Centre";

  if (supabase) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, business_name")
      .eq("id", user.id)
      .maybeSingle();
    if (data) {
      fullName = data.full_name || fullName;
      businessName = data.business_name || businessName;
    }
  }

  return {
    id: user.id,
    email: user.email ?? "",
    fullName,
    businessName,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode: AppMode = isSupabaseConfigured ? "supabase" : "demo";
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    if (!isSupabaseConfigured || !supabase) {
      ensureDemoAccount()
        .then(() => {
          if (!active) return;
          setUser(readDemoSession());
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        if (data.session?.user) {
          setUser(await userFromSupabase(data.session.user));
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        void userFromSupabase(session.user).then((nextUser) => {
          if (active) setUser(nextUser);
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      mode,

      async signIn(email, password) {
        if (mode === "supabase" && supabase) {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw new Error(error.message);
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) setUser(await userFromSupabase(data.session.user));
          return;
        }
        setUser(await demoSignIn(email, password));
      },

      async signUp(input) {
        if (mode === "supabase" && supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: input.email.trim(),
            password: input.password,
            options: {
              data: {
                full_name: input.fullName.trim(),
                business_name: input.businessName.trim(),
              },
            },
          });
          if (error) throw new Error(error.message);
          if (data.session?.user) {
            setUser(await userFromSupabase(data.session.user));
          }
          return { needsConfirmation: !data.session };
        }
        setUser(await demoSignUp(input));
        return { needsConfirmation: false };
      },

      async signOut() {
        if (mode === "supabase" && supabase) {
          await supabase.auth.signOut();
        } else {
          demoSignOut();
        }
        setUser(null);
      },

      async requestPasswordReset(email) {
        if (mode === "supabase" && supabase) {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/login`,
          });
          if (error) throw new Error(error.message);
        }
      },

      async resetDemoPassword(email, password) {
        await demoResetPassword(email, password);
      },
    }),
    [mode, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
