import { isAdmin, useSession } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarCheck, CheckCircle2 } from "lucide-react";
import {
  bookAppointment,
  bookMyAppointment,
  type Appointment,
} from "@/services/appointmentService";import { getDoctors } from "@/services/doctorService";
import { getPatients } from "@/services/patientService";
import { errorMessage } from "@/services/api";
import { Card, Field, PageHeader, StatusBadge, btnOutline, btnPrimary, inputCls } from "@/components/site/ui";

export const Route = createFileRoute("/book")({
  validateSearch: (s: Record<string, unknown>): { doctorId?: number } => {
    const n = Number(s["doctorId"]);
    return Number.isFinite(n) && n > 0 ? { doctorId: n } : {};
  },
  head: () => ({ meta: [{ title: "Book Appointment — DentalCare" }, { name: "description", content: "Book a dental appointment with a DentalCare doctor." }, { property: "og:title", content: "Book Appointment — DentalCare" }, { property: "og:description", content: "Book a dental appointment with a DentalCare doctor." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: BookPage,
});

function BookPage() {
  const session = useSession();
  const admin = isAdmin(session);  const qc = useQueryClient();
  const { doctorId: preselect } = Route.useSearch();
  const doctors = useQuery({ queryKey: ["doctors"], queryFn: getDoctors, retry: 1 });
  const patients = useQuery({ queryKey: ["patients"], queryFn: getPatients, enabled: admin, retry: 1 });
  const [form, setForm] = useState({ doctorId: preselect ? String(preselect) : "", patientId: "", appointmentDate: "", appointmentTime: "", status: "SCHEDULED" });
  const [booked, setBooked] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);

  const book = useMutation({
  mutationFn: () => {
    const body = {
      appointmentDate: form.appointmentDate,
      appointmentTime: form.appointmentTime,
      status: form.status,
    };

    if (admin) {
      return bookAppointment(
        Number(form.doctorId),
        Number(form.patientId),
        body
      );
    }

    return bookMyAppointment(
      Number(form.doctorId),
      body
    );
  },

  onSuccess: (a) => {
    setBooked(a);
    setError(null);
    toast.success("Appointment booked");
    qc.invalidateQueries({ queryKey: ["appointments"] });
  },

  onError: (e) => {
    const m = errorMessage(e);
    setError(m);
    setBooked(null);
    toast.error(m);
  },
});

  const submit = (e: React.FormEvent) => {
  e.preventDefault();

  if (
    !form.doctorId ||
    (admin && !form.patientId) ||
    !form.appointmentDate ||
    !form.appointmentTime
  ) {
    setError("Please fill in every required field.");
    return;
  }

  setError(null);
  book.mutate();
};
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const dName = (id: number) => doctors.data?.find((d) => d.doctorTd === id)?.name ?? `Doctor #${id}`;
  const pName = (id: number) => patients.data?.find((p) => p.patientId === id)?.name ?? `Patient #${id}`;

  return (
    <>
      <PageHeader eyebrow="BOOK A VISIT" title="Book an Appointment" text="Choose your doctor, pick a date and time, and we'll confirm your slot." />
      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-12 lg:grid-cols-[1fr_340px]">
        <Card className="p-8">
          <form onSubmit={submit} className="space-y-5">
            <Field label="Doctor">
              <select className={inputCls} value={form.doctorId} onChange={set("doctorId")}>
                <option value="">{doctors.isLoading ? "Loading doctors…" : "Select a doctor"}</option>
                {doctors.data?.map((d) => <option key={d.doctorTd} value={d.doctorTd}>{d.name} — {d.specialization}</option>)}
              </select>
              {doctors.isError && <span className="mt-1 block text-xs text-destructive">{errorMessage(doctors.error)}</span>}
            </Field>
            {admin ? (
  <Field label="Patient">
    <select
      aria-label="Patient"
      className={inputCls}
      value={form.patientId}
      onChange={set("patientId")}
    >
      <option value="">
        {patients.isLoading ? "Loading patients…" : "Select a patient"}
      </option>

      {patients.data?.map((p) => (
        <option key={p.patientId} value={p.patientId}>
          {p.name} (#{p.patientId})
        </option>
      ))}
    </select>

    <span className="mt-1 block text-xs text-muted-foreground">
      New patient?{" "}
      <Link to="/patients" className="font-semibold text-accent">
        Register here
      </Link>
    </span>
  </Field>
) : (
  <p className="text-sm text-muted-foreground">
    Your patient account will be used automatically.
  </p>
)}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Date"><input type="date" className={inputCls} value={form.appointmentDate} onChange={set("appointmentDate")} /></Field>
              <Field label="Time"><input type="time" className={inputCls} value={form.appointmentTime} onChange={set("appointmentTime")} /></Field>
            </div>
            {admin && (
  <Field label="Status">
    <select
      className={inputCls}
      value={form.status}
      onChange={set("status")}
    >
      <option value="SCHEDULED">Scheduled</option>
    </select>
  </Field>
)}
            {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
            <Button variant="default" className={`${btnPrimary} w-full py-3`} disabled={book.isPending}>
              <CalendarCheck className="h-4 w-4" /> {book.isPending ? "Booking…" : "Book Appointment"}
            </Button>
          </form>
        </Card>

        <div className="space-y-5">
          {booked ? (
            <Card className="border-success">
              <p className="flex items-center gap-2 font-bold text-success"><CheckCircle2 className="h-5 w-5" /> Appointment confirmed</p>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">ID</dt><dd>#{booked.appointmentId}</dd>
                <dt className="text-muted-foreground">Doctor</dt><dd>{dName(booked.doctorId)}</dd>
<dt className="text-muted-foreground">Patient</dt>
<dd>{admin ? pName(booked.patientId) : "You"}</dd>                <dt className="text-muted-foreground">Date</dt><dd>{booked.appointmentDate}</dd>
                <dt className="text-muted-foreground">Time</dt><dd>{booked.appointmentTime?.slice(0, 5)}</dd>
                <dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={booked.status} /></dd>
              </dl>
              <Link to="/appointments" className={`${btnOutline} mt-5 w-full`}>View all appointments</Link>
            </Card>
          ) : (
            <Card className="bg-muted">
              <h3 className="font-bold text-primary">Good to know</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• Pick a time within the doctor's available hours.</li>
                <li>• We'll let you know right away if a slot is already taken.</li>
                <li>• You can cancel anytime from the Appointments page.</li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
