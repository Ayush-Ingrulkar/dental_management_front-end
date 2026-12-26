import { bookingLinkOptions, isAdmin, useSession, type Session } from "@/services/authService";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const col = (title: string, items: [string, "/" | "/doctors" | "/patients" | "/availability" | "/appointments" | "/book"][], session: Session | null = null) => (
  <div>
    <h4 className="mb-4 font-semibold text-primary-foreground">{title}</h4>
    <ul className="space-y-2.5 text-sm">
      {items.map(([l, h]) => (
        <li key={l}><Link {...(h === "/book" ? bookingLinkOptions(session) : { to: h })} className="text-primary-foreground/70 transition hover:text-accent">{l}</Link></li>
      ))}
    </ul>
  </div>
);

export function Footer() {
  const session = useSession();
  const admin = isAdmin(session);
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/70">
            Gentle, modern and trusted dental care for the whole family — delivered by experienced professionals in a comfortable setting.
          </p>
        </div>
        {col("Quick Links", [["Home", "/"], ["Book Appointment", "/book"], ...(session ? [["Appointments", "/appointments"] as [string, "/appointments"]] : [])], session)}
        {col(admin ? "Manage" : "Explore", [["Doctors", "/doctors"], [admin ? "Patients" : "Register patient", "/patients"], ["Availability", "/availability"]])}
        <div>
          <h4 className="mb-4 font-semibold">Contact</h4>
          <ul className="space-y-3 text-sm text-primary-foreground/70">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-accent" />MG road, Camp, Besides Akhtar Samosa, Pune</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-accent" />020-6578562343</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-accent" />info@dentalcare.com</li>
            <li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-accent" />9:00 AM - 7:00 PM</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-6 text-center text-xs text-primary-foreground/60">
        © {new Date().getFullYear()} DentalCare. All rights reserved.
      </div>
    </footer>
  );
}
