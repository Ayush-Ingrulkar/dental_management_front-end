import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { api, errorMessage } from "@/services/api";
import { clearSession, getSession, isAdmin, isPatient, login, refreshSession } from "@/services/authService";

const originalAdapter = api.defaults.adapter;
let sent: InternalAxiosRequestConfig[];
let role: "ADMIN" | "PATIENT";
let denied: number | undefined;
const adapter: AxiosAdapter = async (config) => {
  sent.push(config);
  const response = { config, status: denied ?? 200, statusText: "", headers: new AxiosHeaders(), data: config.url === "/api/auth/login" ? { token: "backend-issued-token", tokenType: "Bearer" } : { email: "test@example.test", roles: [role], expiresAt: Date.now() + 300000 } };
  if (denied) throw new AxiosError("Rejected", "ERR_BAD_REQUEST", config, undefined, response);
  return response;
};
beforeEach(() => { clearSession(); sent = []; role = "ADMIN"; denied = undefined; api.defaults.adapter = adapter; });
afterEach(() => { clearSession(); if (originalAdapter) api.defaults.adapter = originalAdapter; else delete api.defaults.adapter; vi.useRealTimers(); });
describe("Backend-verified role access", () => {
  it("a visitor has no doctor or availability management permission", () => { expect(isAdmin(getSession())).toBe(false); });
  it("an administrator gets management permission only after backend verification", async () => {
    const s = await login("test@example.test", "test-password");
    expect(sent.map((c) => c.url)).toEqual(["/api/auth/login", "/api/auth/me"]);
    expect(isAdmin(s)).toBe(true);
  });
  it("a patient cannot manage doctors or availability", async () => {
    role = "PATIENT";
    const s = await login("test@example.test", "test-password");
    expect(isAdmin(s)).toBe(false);
    expect(isPatient(s)).toBe(true);
  });
  it("locally supplied roles cannot grant administrator access", async () => {
    sessionStorage.setItem("dentalcare.token", "forged-admin-token");
    role = "PATIENT";
    const s = await refreshSession();
    expect(isAdmin(s)).toBe(false);
  });
  it("protected requests carry the JWT Bearer header", async () => {
    await login("test@example.test", "test-password");
    expect(sent.find((c) => c.url === "/api/auth/me")?.headers.get("Authorization")).toBe("Bearer backend-issued-token");
  });
  it("401 removes the session and token", async () => {
    await login("test@example.test", "test-password");
    denied = 401;
    await expect(refreshSession()).rejects.toBeInstanceOf(AxiosError);
    expect(getSession()).toBeNull();
    expect(sessionStorage.getItem("dentalcare.token")).toBeNull();
  });
  it("an expired verified session signs out automatically", async () => {
    vi.useFakeTimers();
    await login("test@example.test", "test-password");
    vi.advanceTimersByTime(300001);
    expect(getSession()).toBeNull();
  });
  it("403 does not silently sign out a valid patient", async () => {
    role = "PATIENT";
    await login("test@example.test", "test-password");
    denied = 403;
    await expect(api.post("/api/doctors", {})).rejects.toBeInstanceOf(AxiosError);
    expect(isPatient(getSession())).toBe(true);
  });
});
