import { isAdmin, useSession } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { DAYS, addAvailability, deleteAvailability, getAvailability, getDoctorAvailability, type Availability } from "@/services/availabilityService";
import { getDoctors, type Doctor } from "@/services/doctorService";
import { errorMessage } from "@/services/api";
import { Card, ConfirmDialog, EmptyState, ErrorState, Field, Loading, PageHeader, btnOutline, btnPrimary, inputCls } from "@/components/site/ui";

export const Route = createFileRoute("/availability")({
  head: () => ({ meta: [{ title: "Availability — DentalCare" }, { name: "description", content: "Manage DentalCare doctors' weekly schedules." }, { property: "og:title", content: "Availability — DentalCare" }, { property: "og:description", content: "Manage DentalCare doctors' weekly schedules." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: AvailabilityPage,
});

const t = (s: string) => (s ?? "").slice(0, 5);
const day = (d: string) => d ? d.charAt(0) + d.slice(1).toLowerCase() : "";

function AvailabilityPage() {
  const admin = isAdmin(useSession());
  const qc = useQueryClient();
  const doctors = useQuery({ queryKey: ["doctors"], queryFn: getDoctors, retry: 1 });
  const [doctorId, setDoctorId] = useState<string>("");
  const list = useQuery({
    queryKey: ["availability", doctorId || "all"],
    queryFn: () => (doctorId ? getDoctorAvailability(Number(doctorId)) : getAvailability()),
    retry: 1,
  });
  const [form, setForm] = useState({ dayOfWeek: "MONDAY", startTime: "09:00", endTime: "13:00", slotDuration: "30" });
  const [delId, setDelId] = useState<number | null>(null);

  const add = useMutation({
    mutationFn: () => addAvailability(Number(doctorId), { ...form, slotDuration: Number(form.slotDuration) }),
    onSuccess: () => { toast.success("Availability added"); qc.invalidateQueries({ queryKey: ["availability"] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: deleteAvailability,
    onSuccess: () => { toast.success("Availability removed"); qc.invalidateQueries({ queryKey: ["availability"] }); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const docName = (a: Availability) => {
    const id = a.doctor?.doctor_Id;
    return a.doctor?.name ?? doctors.data?.find((d: Doctor) => d.doctorTd === id)?.name ?? (id ? `Doctor #${id}` : "—");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId) return toast.error("Select a doctor first");
    add.mutate();
    return undefined;
  };

  return (
    <>
      <PageHeader eyebrow="SCHEDULES" title="Doctor Availability" text={admin ? "Select a doctor to manage their weekly consultation hours." : "View our doctors’ weekly consultation hours."} />
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit">
          <Field label="Doctor">
            <select className={inputCls} value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">All doctors</option>
              {doctors.data?.map((d) => <option key={d.doctorTd} value={d.doctorTd}>{d.name} — {d.specialization}</option>)}
            </select>
          </Field>
          {doctors.isError && <p className="mt-2 text-xs text-destructive">{errorMessage(doctors.error)}</p>}
          {admin && <><h2 className="mt-6 flex items-center gap-2 text-lg font-bold text-primary"><Plus className="h-5 w-5 text-accent" /> Add availability</h2>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <Field label="Day">
              <select className={inputCls} value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}>
                {DAYS.map((d) => <option key={d} value={d}>{day(d)}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start"><input type="time" className={inputCls} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></Field>
              <Field label="End"><input type="time" className={inputCls} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></Field>
            </div>
            <Field label="Slot duration (minutes)"><input type="number" min={5} className={inputCls} value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: e.target.value })} /></Field>
            <Button variant="clinic" className={`${btnPrimary} w-full`} disabled={add.isPending || !doctorId}>{add.isPending ? "Saving…" : doctorId ? "Add availability" : "Select a doctor"}</Button>
          </form></>}
        </Card>

        <div>
          {list.isLoading && <Loading label="Loading schedules…" />}
          {list.isError && <ErrorState error={list.error} onRetry={() => list.refetch()} />}
          {list.data && list.data.length === 0 && <EmptyState text="No availability found." />}
          {list.data && list.data.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {list.data.map((a) => (
                <div key={a.availability_id} className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex min-w-0 gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><CalendarClock className="h-5 w-5" /></span>
                    <div className="min-w-0">
                      <p className="font-bold text-primary">{day(a.dayOfWeek)}</p>
                      <p className="text-sm text-foreground">{t(a.startTime)} – {t(a.endTime)}</p>
                      <p className="truncate text-xs text-muted-foreground">{docName(a)} · {a.slotDuration} min slots</p>
                    </div>
                  </div>
                  {admin && <Button variant="clinicOutline" className={`${btnOutline} shrink-0 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground`} onClick={() => setDelId(a.availability_id)} aria-label="Delete availability"><Trash2 className="h-4 w-4" /></Button>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ConfirmDialog open={admin && delId != null} onOpenChange={(o) => !o && setDelId(null)} title="Remove this time slot?" description="Patients will no longer be able to book during these hours." confirmLabel="Remove" onConfirm={() => { if (delId != null) remove.mutate(delId); setDelId(null); }} />
    </>
  );
}
