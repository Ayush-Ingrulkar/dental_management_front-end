import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Award, Briefcase, GraduationCap, Stethoscope, UserRound } from "lucide-react";
import { getDoctors } from "@/services/doctorService";
import { bookingLinkOptions, useSession } from "@/services/authService";

export function DoctorsSection() {
  const session = useSession();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["doctors"], queryFn: getDoctors, retry: 1 });
  const doctors = (data ?? []).slice(0, 6);

  return (
    <section id="doctors" className="bg-muted py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-widest text-accent">OUR DOCTORS</p>
          <h2 className="mt-3 text-3xl font-extrabold text-primary md:text-4xl">Meet Our Dental Experts</h2>
          <p className="mt-4 text-muted-foreground">Skilled, caring specialists dedicated to keeping your smile healthy.</p>
        </div>

        {isLoading && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-background" />)}
          </div>
        )}

        {isError && (
          <div className="mx-auto mt-12 max-w-md rounded-2xl bg-background p-8 text-center shadow-sm">
            <Stethoscope className="mx-auto h-10 w-10 text-accent" />
            <p className="mt-4 font-semibold text-primary">We couldn't load our doctors right now.</p>
            <p className="mt-1 text-sm text-muted-foreground">Please make sure the DentalCare server is running, then try again.</p>
            <button onClick={() => refetch()} className="mt-5 rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground">Try again</button>
          </div>
        )}

        {!isLoading && !isError && doctors.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">No doctors have been added yet.</p>
        )}

        {doctors.length > 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((d, i) => (
              <article key={d.doctorTd ?? i} className="group rounded-2xl bg-background p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent"><UserRound className="h-8 w-8" /></div>
                <h3 className="mt-5 text-lg font-bold text-primary">{d.name}</h3>
                <p className="flex items-center gap-2 text-sm font-medium text-accent"><Award className="h-4 w-4" />{d.specialization}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><GraduationCap className="h-4 w-4" />{d.qualification}</li>
                  <li className="flex items-center gap-2"><Briefcase className="h-4 w-4" />{d.experience} {typeof d.experience === "number" ? "years experience" : ""}</li>
                </ul>
                <Link {...bookingLinkOptions(session, d.doctorTd)} className="mt-6 inline-flex w-full justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition group-hover:bg-accent">Book Appointment</Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
