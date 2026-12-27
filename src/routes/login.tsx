import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { login, postLoginDestination } from "@/services/authService";
import { errorMessage } from "@/services/api";
import { Card, Field, btnPrimary, inputCls } from "@/components/site/ui";
export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: "/book"; doctorId?: number } => {
    if (search["redirect"] !== "/book") return {};
    const doctorId = Number(search["doctorId"]);
    return Number.isInteger(doctorId) && doctorId > 0 ? { redirect: "/book", doctorId } : { redirect: "/book" };
  },
  head: () => ({ meta: [
    { title: "Sign in — DentalCare" },
    { name: "description", content: "Sign in to your DentalCare account." },
    { property: "og:title", content: "Sign in — DentalCare" },
    { property: "og:description", content: "Sign in to your DentalCare account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect, doctorId } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => login(email.trim(), password),
    onSuccess: (s) => {
      toast.success("Signed in");
      const to = postLoginDestination(s, redirect);
      navigate({ to, search: to === "/book" && doctorId !== undefined ? { doctorId } : {}, replace: true });
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setError(null);
    m.mutate();
  };
  return (
    <div className="bg-muted px-5 py-20">
      <Card className="mx-auto max-w-md p-8">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent"><LockKeyhole className="h-6 w-6" /></span>
        <h1 className="mt-4 text-2xl font-extrabold text-primary">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">Administrators and registered patients sign in here.</p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label="Email"><input type="email" autoComplete="username" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Password"><input type="password" autoComplete="current-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
          <Button variant="default" className={`${btnPrimary} w-full py-3`} disabled={m.isPending}>{m.isPending ? "Signing in…" : "Sign in"}</Button>
          <div className="mt-6 text-center text-sm">
  <span className="text-muted-foreground">
    Don't have an account?{" "}
  </span>

  <Link
    to="/register"
    className="font-semibold text-accent hover:underline"
  >
    Sign up
  </Link>
</div>
        </form>
      </Card>
    </div>
  );
}
