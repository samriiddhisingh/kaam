import type { AuthUser } from "./types";
import { uid } from "./utils";

interface DemoAccount extends AuthUser {
  passwordHash: string;
  createdAt: string;
}

const ACCOUNTS_KEY = "kaam.accounts.v1";
const SESSION_KEY = "kaam.session.v1";

const DEMO_EMAIL = "demo@kaam.app";
const DEMO_PASSWORD = "demo1234";

function readAccounts(): DemoAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: DemoAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(`kaam.local.v1::${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function toUser(account: DemoAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    businessName: account.businessName,
  };
}

function writeSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function readDemoSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.id || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function ensureDemoAccount() {
  const accounts = readAccounts();
  if (accounts.some((account) => account.email === DEMO_EMAIL)) return;
  const account: DemoAccount = {
    id: "demo-tutor",
    email: DEMO_EMAIL,
    fullName: "Riya Sharma",
    businessName: "Sharma's Learning Hub",
    passwordHash: await hashPassword(DEMO_PASSWORD),
    createdAt: new Date().toISOString(),
  };
  writeAccounts([...accounts, account]);
}

export const demoCredentials = { email: DEMO_EMAIL, password: DEMO_PASSWORD };

export async function demoSignIn(email: string, password: string): Promise<AuthUser> {
  const accounts = readAccounts();
  const normalized = email.trim().toLowerCase();
  const account = accounts.find((item) => item.email === normalized);
  if (!account) throw new Error("No account found with that email address.");
  const hash = await hashPassword(password);
  if (hash !== account.passwordHash) throw new Error("Incorrect password. Please try again.");
  const user = toUser(account);
  writeSession(user);
  return user;
}

export async function demoSignUp(input: {
  fullName: string;
  email: string;
  password: string;
  businessName: string;
}): Promise<AuthUser> {
  const accounts = readAccounts();
  const normalized = input.email.trim().toLowerCase();
  if (accounts.some((item) => item.email === normalized)) {
    throw new Error("An account with this email already exists. Try logging in.");
  }
  const account: DemoAccount = {
    id: `user-${uid()}`,
    email: normalized,
    fullName: input.fullName.trim(),
    businessName: input.businessName.trim(),
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  writeAccounts([...accounts, account]);
  const user = toUser(account);
  writeSession(user);
  return user;
}

export function demoSignOut() {
  localStorage.removeItem(SESSION_KEY);
}

export async function demoResetPassword(email: string, password: string) {
  const accounts = readAccounts();
  const normalized = email.trim().toLowerCase();
  const index = accounts.findIndex((item) => item.email === normalized);
  if (index === -1) throw new Error("No account found with that email address.");
  accounts[index] = { ...accounts[index], passwordHash: await hashPassword(password) };
  writeAccounts(accounts);
}
