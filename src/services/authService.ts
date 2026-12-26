import { useEffect, useSyncExternalStore } from "react";
import { api } from "./api";

export type Role = "ADMIN" | "PATIENT";
export type Session = { email: string; roles: Role[]; expiresAt: number };
const KEY = "dentalcare.token";
const listeners = new Set<() => void>();
let session: Session | null = null;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;
let generation = 0;
const notify = () => listeners.forEach((l) => l());

export function getSession() { return session; }

export function clearSession() {
  generation++;
  session = null;
  clearTimeout(expiryTimer);
  if (typeof window !== "undefined") sessionStorage.removeItem(KEY);
  notify();
}

export async function refreshSession(): Promise<Session | null> {
  const token = sessionStorage.getItem(KEY);
  if (!token) { clearSession(); return null; }
  const current = ++generation;
  try {
    // This endpoint verifies the signature, expiry and authorities on Spring Boot.
    const { data } = await api.get<Session>("/api/auth/me");
    if (current !== generation || token !== sessionStorage.getItem(KEY)) return null;
    if (!Number.isFinite(data.expiresAt) || data.expiresAt <= Date.now()) { clearSession(); return null; }
    session = { email: data.email, roles: data.roles.filter((r) => r === "ADMIN" || r === "PATIENT"), expiresAt: data.expiresAt };
    clearTimeout(expiryTimer);
    expiryTimer = setTimeout(clearSession, Math.min(data.expiresAt - Date.now(), 2147483647));
    notify();
    return session;
  } catch (error) {
    if (current === generation) clearSession();
    throw error;
  }
}

export async function login(email: string, password: string): Promise<Session> {
  clearSession();
  const { data } = await api.post<{ token: string; tokenType: string }>("/api/auth/login", { email, password });
  sessionStorage.setItem(KEY, data.token);
  const result = await refreshSession();
  if (!result) throw new Error("Unable to verify this session.");
  return result;
}

export function useSession(): Session | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, getSession, () => null);
}

export function useSessionLifecycle() {
  useEffect(() => {
    const invalidated = () => clearSession();
    window.addEventListener("dentalcare:session-invalid", invalidated);
    refreshSession().catch(() => {});
    return () => window.removeEventListener("dentalcare:session-invalid", invalidated);
  }, []);
}
export const isAdmin = (s: Session | null) => !!s?.roles.includes("ADMIN");
export const isPatient = (s: Session | null) => !!s?.roles.includes("PATIENT");

export function bookingLinkOptions(s: Session | null, doctorId?: number) {
  const search = doctorId === undefined ? {} : { doctorId };
  return s
    ? { to: "/book" as const, search }
    : { to: "/login" as const, search: { redirect: "/book" as const, ...search } };
}

export function postLoginDestination(s: Session, redirect?: string) {
  if (isAdmin(s)) return "/admin" as const;
  if (isPatient(s) && redirect === "/book") return "/book" as const;
  return "/appointments" as const;
}
