import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import { registerPatient } from "@/services/patientService";
import { errorMessage } from "@/services/api";
import { Card, Field, btnPrimary, inputCls } from "@/components/site/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      registerPatient({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      }),

    onSuccess: () => {
      toast.success("Registration successful! Please sign in.");
      navigate({ to: "/login" });
    },

    onError: (e) => setError(errorMessage(e)),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() ||
        !form.phone.trim() || !form.password) {
      return setError("Please fill in all fields.");
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      return setError("Phone number must contain exactly 10 digits.");
    }

    if (form.password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    mutation.mutate();
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-muted px-5 py-20">
      <Card className="mx-auto max-w-md p-8">

        <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent">
          <UserPlus className="h-6 w-6" />
        </span>

        <h1 className="mt-4 text-2xl font-extrabold text-primary">
          Create Account
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Register as a new DentalCare patient.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          <Field label="Full Name">
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Enter your full name"
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              className={inputCls}
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="Enter your email"
            />
          </Field>

          <Field label="Phone Number">
            <input
              type="tel"
              maxLength={10}
              className={inputCls}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="10-digit mobile number"
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              className={inputCls}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="Minimum 8 characters"
            />
          </Field>

          <Field label="Confirm Password">
            <input
              type="password"
              className={inputCls}
              value={form.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              placeholder="Re-enter password"
            />
          </Field>

          {error && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            variant="default"
            className={`${btnPrimary} w-full py-3`}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Creating Account..." : "Sign Up"}
          </Button>

        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-accent">
            Sign In
          </Link>
        </p>

      </Card>
    </div>
  );
}