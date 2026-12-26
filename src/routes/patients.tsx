import { isAdmin, useSession } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, Plus, Trash2, X } from "lucide-react";
import { createPatient, deletePatient, getPatient, getPatients, type PatientInput } from "@/services/patientService";
import { errorMessage } from "@/services/api";
import { Card, ConfirmDialog, EmptyState, ErrorState, Field, Loading, PageHeader, btnOutline, btnPrimary, inputCls } from "@/components/site/ui";

export const Route = createFileRoute("/patients")({
  head: () => ({ meta: [{ title: "Patients — DentalCare" }, { name: "description", content: "Register and manage DentalCare patients." }, { property: "og:title", content: "Patients — DentalCare" }, { property: "og:description", content: "Register and manage DentalCare patients." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: PatientsPage,
});

const empty: PatientInput = { name: "", email: "", phone: "", password: "" };

function PatientsPage() {
  const admin = isAdmin(useSession());
  const [registeredId, setRegisteredId] = useState<number | null>(null);
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["patients"], queryFn: getPatients, enabled: admin, retry: 1 });
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [viewId, setViewId] = useState<number | null>(null);
  const [delId, setDelId] = useState<number | null>(null);
  const detail = useQuery({ queryKey: ["patient", viewId], queryFn: () => viewId == null ? Promise.reject(new Error("No patient selected")) : getPatient(viewId), enabled: admin && viewId != null, retry: 0 });

  const create = useMutation({
    mutationFn: createPatient,
    onSuccess: (p) => { setRegisteredId(p.patientId); toast.success("Patient registered"); setForm(empty); qc.invalidateQueries({ queryKey: ["patients"] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: deletePatient,
    onSuccess: () => { toast.success("Patient deleted"); qc.invalidateQueries({ queryKey: ["patients"] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er["name"] = "Enter the patient's name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er["email"] = "Enter a valid email";
    if (!/^[0-9]{10}$/.test(form.phone.replace(/[\s-]/g, ""))) er["phone"] = "Enter a valid 10-digit phone number";
    if (form.password.length < 8) er["password"] = "Use at least 8 characters";
    setErrors(er);
    if (Object.keys(er).length) return;
    create.mutate({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.replace(/[\s-]/g, ""), password: form.password });
  };
  const set = (k: keyof PatientInput) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader eyebrow="PATIENTS" title="Patients" text={admin ? "Register patients and manage existing records." : "Register for your dental visit."} />
      <div className={`mx-auto grid max-w-7xl gap-8 px-5 py-12 ${admin ? "lg:grid-cols-[360px_1fr]" : "max-w-lg"}`}>
        <Card className="h-fit">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary"><Plus className="h-5 w-5 text-accent" /> Register patient</h2>
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <Field label="Full name" error={errors["name"]}><input className={inputCls} value={form.name} onChange={set("name")} placeholder="Rahul Verma" /></Field>
            <Field label="Email" error={errors["email"]}><input type="email" className={inputCls} value={form.email} onChange={set("email")} placeholder="rahul@example.com" /></Field>
            <Field label="Phone" error={errors["phone"]}><input type="tel" className={inputCls} value={form.phone} onChange={set("phone")} placeholder="9876543210" /></Field>
            <Field label="Password" error={errors["password"]}><input type="password" autoComplete="new-password" className={inputCls} value={form.password} onChange={set("password")} /></Field>
            {registeredId != null && <p role="status" className="text-sm text-success">Registered successfully. Your patient ID is #{registeredId}. Use this ID when booking.</p>}
            <Button variant="clinic" className={`${btnPrimary} w-full`} disabled={create.isPending}>{create.isPending ? "Saving…" : "Register patient"}</Button>
          </form>
        </Card>

        {admin && <Card className="p-0">
          {list.isLoading && <Loading label="Loading patients…" />}
          {list.isError && <ErrorState error={list.error} onRetry={() => list.refetch()} />}
          {list.data && list.data.length === 0 && <EmptyState text="No patients registered yet." />}
          {list.data && list.data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-muted text-left text-muted-foreground">
                  <tr><th className="px-5 py-3 font-medium">ID</th><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Email</th><th className="px-5 py-3 font-medium">Phone</th><th className="px-5 py-3" /></tr>
                </thead>
                <tbody>
                  {list.data.map((p) => (
                    <tr key={p.patientId} className="border-t border-border">
                      <td className="px-5 py-3 text-muted-foreground">#{p.patientId}</td>
                      <td className="px-5 py-3 font-semibold text-primary">{p.name}</td>
                      <td className="px-5 py-3">{p.email}</td>
                      <td className="px-5 py-3">{p.phone}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <Button variant="clinicOutline" className={btnOutline} onClick={() => setViewId(p.patientId)} aria-label={`View ${p.name}`}><Eye className="h-4 w-4" /></Button>
                          <Button variant="clinicOutline" className={`${btnOutline} border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground`} onClick={() => setDelId(p.patientId)} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>}
      </div>

      {admin && viewId != null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-5" onClick={() => setViewId(null)}>
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-primary">Patient details</h2><Button variant="ghost" size="icon" onClick={() => setViewId(null)} aria-label="Close"><X className="h-5 w-5" /></Button></div>
            {detail.isLoading && <Loading />}
            {detail.isError && <ErrorState error={detail.error} />}
            {detail.data && (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="text-muted-foreground">ID</dt><dd>{detail.data.patientId}</dd>
                <dt className="text-muted-foreground">Name</dt><dd className="font-semibold">{detail.data.name}</dd>
                <dt className="text-muted-foreground">Email</dt><dd>{detail.data.email}</dd>
                <dt className="text-muted-foreground">Phone</dt><dd>{detail.data.phone}</dd>
              </dl>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog open={admin && delId != null} onOpenChange={(o) => !o && setDelId(null)} title="Delete this patient?" description="This permanently removes the patient record." confirmLabel="Delete" onConfirm={() => { if (delId != null) remove.mutate(delId); setDelId(null); }} />
    </>
  );
}
