import { describe, expect, it } from "vitest";
import { bookingLinkOptions, postLoginDestination, type Session } from "@/services/authService";

const patient: Session = { email: "patient@example.test", roles: ["PATIENT"], expiresAt: 2000000000000 };
const admin: Session = { email: "admin@example.test", roles: ["ADMIN"], expiresAt: 2000000000000 };

describe("Homepage booking sign-in flow", () => {
  it("sends a guest to login with the booking destination", () => {
    expect(bookingLinkOptions(null)).toEqual({ to: "/login", search: { redirect: "/book" } });
  });
  it("takes a verified patient to booking after signing in from the homepage", () => {
    expect(postLoginDestination(patient, "/book")).toBe("/book");
  });
  it("takes a verified administrator to the admin dashboard after signing in from the homepage", () => {
    expect(postLoginDestination(admin, "/book")).toBe("/admin");
  });
  it("lets a signed-in user open booking without another login", () => {
    expect(bookingLinkOptions(patient)).toEqual({ to: "/book", search: {} });
    expect(bookingLinkOptions(admin)).toEqual({ to: "/book", search: {} });
  });
  it("preserves the normal patient sign-in destination", () => {
    expect(postLoginDestination(patient)).toBe("/appointments");
  });
  it("never follows an arbitrary external redirect", () => {
    expect(postLoginDestination(patient, "https://example.test")).toBe("/appointments");
  });
  it("preserves the chosen homepage doctor through the login link", () => {
    expect(bookingLinkOptions(null, 7)).toEqual({ to: "/login", search: { redirect: "/book", doctorId: 7 } });
    expect(bookingLinkOptions(patient, 7)).toEqual({ to: "/book", search: { doctorId: 7 } });
  });
});