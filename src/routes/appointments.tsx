import { isAdmin, useSession } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Link as LoginLink } from "@tanstack/react-router";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Search, Trash2, XCircle, Plus } from "lucide-react";
import { cancelAppointment, completeAppointment, deleteAppointment, getAppointments, getPatientAppointments, getMyAppointments, cancelMyAppointment } from "@/services/appointmentService";
import { getDoctors } from "@/services/doctorService";
import { getPatients } from "@/services/patientService";
import { errorMessage } from "@/services/api";
import { Card, ConfirmDialog, EmptyState, ErrorState, Loading, PageHeader, StatusBadge, btnOutline, btnPrimary, inputCls } from "@/components/site/ui";

export const Route = createFileRoute("/appointments")({
  head: () => ({ meta: [{ title: "Appointments — DentalCare" }, { name: "description", content: "View and manage DentalCare appointments." }, { property: "og:title", content: "Appointments — DentalCare" }, { property: "og:description", content: "View and manage DentalCare appointments." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: AppointmentsPage,
});

type Pending = { kind: "cancel" | "delete"; id: number } | null;

function AppointmentsPage() {
  const session = useSession();
  const admin = isAdmin(session);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [patientId, setPatientId] = useState<number | null>(null);
  const list = useQuery({
    queryKey: ["appointments", session?.email, admin ? patientId ?? "all" : "mine"],
    queryFn: () => admin ? (patientId ? getPatientAppointments(patientId) : getAppointments()) : getMyAppointments(),
    enabled: !!session,
    retry: 1,
  });
  const doctors = useQuery({ queryKey: ["doctors"], queryFn: getDoctors, retry: 1 });
  const patients = useQuery({ queryKey: ["patients"], queryFn: getPatients, enabled: admin, retry: 1 });
  const [pending, setPending] = useState<Pending>(null);

  const done = (msg: string) => () => { toast.success(msg); qc.invalidateQueries({ queryKey: ["appointments"] }); };
  const onError = (e: unknown) => toast.error(errorMessage(e));
  const cancel = useMutation({ mutationFn: admin ? cancelAppointment : cancelMyAppointment, onSuccess: done("Appointment cancelled"), onError });
  const complete = useMutation({ mutationFn: completeAppointment, onSuccess: done("Appointment marked completed"), onError });
  const remove = useMutation({ mutationFn: deleteAppointment, onSuccess: done("Appointment deleted"), onError });

  const dName = (id: number) => doctors.data?.find((d) => d.doctorTd === id)?.name ?? `Doctor #${id}`;
  const pName = (id: number) => patients.data?.find((p) => p.patientId === id)?.name ?? `Patient #${id}`;

  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(search);
    if (!search.trim()) return setPatientId(null);
    if (!Number.isInteger(n) || n <= 0) return toast.error("Enter a valid patient ID");
    setPatientId(n);
  };

  if (!session) return <div className="mx-auto max-w-md px-5 py-24 text-center"><h1 className="text-2xl font-bold text-primary">Sign in to view appointments</h1><LoginLink to="/login" className={`${btnPrimary} mt-6`}>Sign in</LoginLink></div>;

  return (
    <>
      <PageHeader eyebrow="APPOINTMENTS" title="Appointments" text={admin ? "Track every visit and update appointment status." : "View and cancel your own appointments."} />
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {admin && <form onSubmit={doSearch} className="flex gap-2">
            <input className={`${inputCls} sm:w-64`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient ID" inputMode="numeric" />
            <Button variant="clinicOutline" className={btnOutline}><Search className="h-4 w-4" /> Search</Button>
            {patientId && <Button type="button" className={btnOutline} onClick={() => { setPatientId(null); setSearch(""); }}>Clear</Button>}
          </form>}
          <Link to="/book" className={btnPrimary}><Plus className="h-4 w-4" /> Book appointment</Link>
        </div>

        <Card className="p-0">
          {list.isLoading && <Loading label="Loading appointments…" />}
          {list.isError && <ErrorState error={list.error} onRetry={() => list.refetch()} />}
          {list.data && list.data.length === 0 && <EmptyState text={patientId ? `No appointments found for patient #${patientId}.` : "No appointments booked yet."} />}
          {list.data && list.data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-muted text-left text-muted-foreground">
                  <tr>{["ID", "Patient", "Doctor", "Date", "Time", "Status", ""].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {list.data.map((a) => {
                    const active = a.status?.toUpperCase() === "SCHEDULED";
                    return (
                      <tr key={a.appointmentId} className="border-t border-border">
                        <td className="px-5 py-3 text-muted-foreground">#{a.appointmentId}</td>
                        <td className="px-5 py-3 font-semibold text-primary">{pName(a.patientId)}</td>
                        <td className="px-5 py-3">{dName(a.doctorId)}</td>
                        <td className="px-5 py-3">{a.appointmentDate}</td>
                        <td className="px-5 py-3">{a.appointmentTime?.slice(0, 5)}</td>
                        <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            {admin && active && <Button variant="clinicOutline" className={`${btnOutline} border-success text-success hover:bg-success hover:text-primary-foreground`} onClick={() => complete.mutate(a.appointmentId)} title="Mark completed" aria-label="Mark completed"><CheckCircle2 className="h-4 w-4" /></Button>}
                            {active && <Button variant="clinicOutline" className={btnOutline} onClick={() => setPending({ kind: "cancel", id: a.appointmentId })} title="Cancel" aria-label="Cancel appointment"><XCircle className="h-4 w-4" /></Button>}
                            {admin && <Button variant="clinicOutline" className={`${btnOutline} border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground`} onClick={() => setPending({ kind: "delete", id: a.appointmentId })} title="Delete" aria-label="Delete appointment"><Trash2 className="h-4 w-4" /></Button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <ConfirmDialog
        open={pending != null}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending?.kind === "delete" ? "Delete this appointment?" : "Cancel this appointment?"}
        description={pending?.kind === "delete" ? "The appointment record will be permanently removed." : "The patient's slot will be released."}
        confirmLabel={pending?.kind === "delete" ? "Delete" : "Cancel appointment"}
        onConfirm={() => { if (pending) (pending.kind === "delete" ? remove : cancel).mutate(pending.id); setPending(null); }}
      />
    </>
  );
}
