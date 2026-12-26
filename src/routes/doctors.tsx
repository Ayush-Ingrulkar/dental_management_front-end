import { isAdmin, useSession } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Award,
  Briefcase,
  Eye,
  GraduationCap,
  Plus,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import {
  createDoctor,
  deleteDoctor,
  getDoctor,
  getDoctors,
  type DoctorInput,
} from "@/services/doctorService";

import { getDoctorAvailability } from "@/services/availabilityService";
import { errorMessage } from "@/services/api";

import {
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Loading,
  PageHeader,
  btnOutline,
  btnPrimary,
  inputCls,
} from "@/components/site/ui";

export const Route = createFileRoute("/doctors")({
  head: () => ({
    meta: [
      { title: "Doctors — DentalCare" },
      {
        name: "description",
        content: "Meet and manage DentalCare's dentists.",
      },
      { property: "og:title", content: "Doctors — DentalCare" },
      {
        property: "og:description",
        content: "Meet and manage DentalCare's dentists.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DoctorsPage,
});

const empty = {
  name: "",
  specialization: "",
  qualification: "",
  experience: "",
};

function DoctorsPage() {
const session = useSession();
const admin = isAdmin(session);  const qc = useQueryClient();

  // Fetch all doctors
  const list = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
    retry: 1,
  });

  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [viewId, setViewId] = useState<number | null>(null);
  const [delId, setDelId] = useState<number | null>(null);

  // Fetch selected doctor details
  const detail = useQuery({
    queryKey: ["doctor", viewId],
    queryFn: () =>
      viewId == null
        ? Promise.reject(new Error("No doctor selected"))
        : getDoctor(viewId),
    enabled: viewId != null,
    retry: 0,
  });

  // Fetch availability of selected doctor
  const availability = useQuery({
    queryKey: ["doctorAvailability", viewId],
    queryFn: () => getDoctorAvailability(viewId!),
    enabled: viewId != null,
    retry: 1,
  });

  // Register doctor
  const create = useMutation({
    mutationFn: (d: DoctorInput) => createDoctor(d),

    onSuccess: () => {
      toast.success("Doctor registered");
      setForm(empty);
      qc.invalidateQueries({ queryKey: ["doctors"] });
    },

    onError: (e) => toast.error(errorMessage(e)),
  });

  // Delete doctor
  const remove = useMutation({
    mutationFn: deleteDoctor,

    onSuccess: () => {
      toast.success("Doctor deleted");
      qc.invalidateQueries({ queryKey: ["doctors"] });
    },

    onError: (e) => toast.error(errorMessage(e)),
  });

  // Doctor registration form submission
  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    const er: Record<string, string> = {};

    if (!form.name.trim()) {
      er["name"] = "Name is required";
    }

    if (!form.specialization.trim()) {
      er["specialization"] = "Specialization is required";
    }

    if (!form.qualification.trim()) {
      er["qualification"] = "Qualification is required";
    }

    if (form.experience === "" || Number(form.experience) < 0) {
      er["experience"] = "Enter years of experience";
    }

    setErrors(er);

    if (Object.keys(er).length) return;

    create.mutate({
      ...form,
      name: form.name.trim(),
      experience: Number(form.experience),
    });
  };

  const set =
    (k: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader
        eyebrow="OUR DOCTORS"
        title="Doctors"
        text={
          admin
            ? "Browse our dental specialists and manage the team."
            : "Meet our dental specialists and book your next visit."
        }
      />

      <div
        className={`mx-auto grid max-w-7xl gap-8 px-5 py-12 ${
          admin ? "lg:grid-cols-[360px_1fr]" : ""
        }`}
      >
        {/* Admin: Register Doctor */}
        {admin && (
          <Card className="h-fit lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
              <Plus className="h-5 w-5 text-accent" />
              Register doctor
            </h2>

            <form
              onSubmit={submit}
              className="mt-5 space-y-4"
              noValidate
            >
              <Field label="Full name" error={errors["name"]}>
                <input
                  className={inputCls}
                  value={form.name}
                  onChange={set("name")}
                  placeholder="Dr. Priya Sharma"
                />
              </Field>

              <Field
                label="Specialization"
                error={errors["specialization"]}
              >
                <input
                  className={inputCls}
                  value={form.specialization}
                  onChange={set("specialization")}
                  placeholder="Orthodontics"
                />
              </Field>

              <Field
                label="Qualification"
                error={errors["qualification"]}
              >
                <input
                  className={inputCls}
                  value={form.qualification}
                  onChange={set("qualification")}
                  placeholder="BDS, MDS"
                />
              </Field>

              <Field
                label="Experience (years)"
                error={errors["experience"]}
              >
                <input
                  type="number"
                  min={0}
                  className={inputCls}
                  value={form.experience}
                  onChange={set("experience")}
                  placeholder="8"
                />
              </Field>

              <Button
                variant="default"
                className={`${btnPrimary} w-full`}
                disabled={create.isPending}
              >
                {create.isPending ? "Saving…" : "Register doctor"}
              </Button>
            </form>
          </Card>
        )}

        {/* Doctor List */}
        <div>
          {list.isLoading && <Loading label="Loading doctors…" />}

          {list.isError && (
            <ErrorState
              error={list.error}
              onRetry={() => list.refetch()}
            />
          )}

          {list.data && list.data.length === 0 && (
            <EmptyState text="No doctors registered yet." />
          )}

          {list.data && list.data.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {list.data.map((d) => (
                <article
                  key={d.doctorTd}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
                    <UserRound className="h-7 w-7" />
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-primary">
                    {d.name}
                  </h3>

                  <p className="flex items-center gap-2 text-sm font-medium text-accent">
                    <Award className="h-4 w-4" />
                    {d.specialization}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      {d.qualification}
                    </li>

                    <li className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      {d.experience} years experience
                    </li>
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-2">
                   {session ? (
  <Link
    to="/book"
    search={{ doctorId: d.doctorTd }}
    className={`${btnPrimary} px-4 py-2`}
  >
    Book
  </Link>
) : (
  <Link
    to="/login"
    className={`${btnPrimary} px-4 py-2`}
  >
    Book
  </Link>
)}
                    <Button
                      variant="outline"
                      className={btnOutline}
                      onClick={() => setViewId(d.doctorTd)}
                      aria-label={`View ${d.name}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>

                    {admin && (
                      <Button
                        variant="outline"
                        className={`${btnOutline} border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground`}
                        onClick={() => setDelId(d.doctorTd)}
                        aria-label={`Delete ${d.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Doctor Details Popup */}
      {viewId != null && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-5"
          onClick={() => setViewId(null)}
        >
          <div
            className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-primary">
                Doctor details
              </h2>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewId(null)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {detail.isLoading && <Loading />}

            {detail.isError && (
              <ErrorState error={detail.error} />
            )}

            {detail.data && (
              <>
                {/* Doctor Information */}
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">ID</dt>
                  <dd>{detail.data.doctorTd}</dd>

                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-semibold">
                    {detail.data.name}
                  </dd>

                  <dt className="text-muted-foreground">
                    Specialization
                  </dt>
                  <dd>{detail.data.specialization}</dd>

                  <dt className="text-muted-foreground">
                    Qualification
                  </dt>
                  <dd>{detail.data.qualification}</dd>

                  <dt className="text-muted-foreground">
                    Experience
                  </dt>
                  <dd>{detail.data.experience} years</dd>
                </dl>

                {/* Weekly Availability */}
                <div className="mt-6 border-t border-border pt-5">
                  <h3 className="mb-3 font-bold text-primary">
                    Weekly Availability
                  </h3>

                  {availability.isLoading && (
                    <Loading label="Loading availability..." />
                  )}

                  {availability.isError && (
                    <ErrorState
                      error={availability.error}
                      onRetry={() => availability.refetch()}
                    />
                  )}

                  {availability.data?.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No availability has been added for this doctor.
                    </p>
                  )}

                  {availability.data &&
                    availability.data.length > 0 && (
                      <div className="space-y-3">
                        {availability.data.map((a) => (
                          <div
                            key={a.availability_id}
                            className="flex items-center justify-between rounded-lg bg-muted p-3 text-sm"
                          >
                            <span className="font-semibold">
                              {a.dayOfWeek}
                            </span>

                            <div className="text-right">
                              <p className="text-muted-foreground">
                                {a.startTime.slice(0, 5)} -{" "}
                                {a.endTime.slice(0, 5)}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {a.slotDuration} min slots
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={admin && delId != null}
        onOpenChange={(o) => !o && setDelId(null)}
        title="Delete this doctor?"
        description="This permanently removes the doctor from DentalCare."
        confirmLabel="Delete"
        onConfirm={() => {
          if (delId != null) remove.mutate(delId);
          setDelId(null);
        }}
      />
    </>
  );
}