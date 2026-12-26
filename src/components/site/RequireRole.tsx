import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useSession, type Role } from "@/services/authService";
import { btnPrimary } from "./ui";

// UI-only gate: hides admin screens from visitors. The backend still authorizes every request.
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const session = useSession();
  if (session?.roles.includes(role)) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <ShieldAlert className="mx-auto h-12 w-12 text-accent" />
      <h1 className="mt-4 text-2xl font-extrabold text-primary">{session ? "Access restricted" : "Please sign in"}</h1>
      <p className="mt-2 text-muted-foreground">
        {session ? "Your account doesn't have permission to view this page." : "This page is only available to signed-in staff."}
      </p>
      {!session && <Link to="/login" className={`${btnPrimary} mt-6`}>Sign in</Link>}
    </div>
  );
}
