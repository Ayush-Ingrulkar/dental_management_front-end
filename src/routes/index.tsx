import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, HeartHandshake, ShieldCheck, Smile, Sparkles, Sun, Syringe, Activity, Microscope, UserCheck, Star } from "lucide-react";

import { DoctorsSection } from "@/components/site/DoctorsSection";
import { bookingLinkOptions, useSession } from "@/services/authService";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DentalCare — A Healthier Smile Starts Here" },
      { name: "description", content: "Professional dental treatments, experienced dentists and easy appointment booking at DentalCare." }, { property: "og:title", content: "DentalCare — A Healthier Smile Starts Here" }, { property: "og:description", content: "Professional dental treatments, experienced dentists and easy appointment booking at DentalCare." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const treatments = [
  { icon: Smile, title: "General Dentistry", text: "Check-ups, cleanings and fillings to keep your teeth healthy every day." },
  { icon: Activity, title: "Orthodontics", text: "Braces and aligners that straighten teeth and correct your bite." },
  { icon: Syringe, title: "Root Canal Treatment", text: "Painless, precise treatment that saves infected or damaged teeth." },
  { icon: Sparkles, title: "Cosmetic Dentistry", text: "Veneers, bonding and smile makeovers for a confident look." },
  { icon: Sun, title: "Teeth Whitening", text: "Safe, professional whitening for a visibly brighter smile." },
  { icon: ShieldCheck, title: "Dental Implants", text: "Natural-looking, long-lasting replacements for missing teeth." },
];

const reasons = [
  { icon: UserCheck, title: "Experienced Dental Professionals", text: "Qualified specialists with years of hands-on clinical experience." },
  { icon: Microscope, title: "Modern Dental Care", text: "Advanced equipment and strict sterilisation for safe treatment." },
  { icon: HeartHandshake, title: "Patient-Focused Approach", text: "Clear explanations, gentle care and plans built around you." },
  { icon: CalendarCheck, title: "Easy Appointment Booking", text: "Choose your doctor and time slot in just a few clicks." },
];

const Eyebrow = ({ children }: { children: string }) => (
  <p className="text-sm font-semibold tracking-widest text-accent">{children}</p>
);

function Index() {
  const bookingLink = bookingLinkOptions(useSession());
  return (
    <div id="top" className="min-h-screen bg-background">

      {/* Hero */}
      <section className="bg-muted">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <Eyebrow>YOUR SMILE, OUR PRIORITY</Eyebrow>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-primary md:text-6xl">A Healthier Smile Starts Here</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              From routine check-ups to advanced treatments, our experienced dentists provide gentle, modern care for every member of your family.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link {...bookingLink} className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground shadow-md transition hover:brightness-95">
                Book Appointment <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/doctors" className="inline-flex items-center rounded-full border-2 border-primary px-7 py-3 font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground">
                Meet Our Doctors
              </Link>
            </div>
          </div>
          <div className="relative">
<img
  src="/images/hero.jpg"
  alt="Dentist caring for a smiling patient at DentalCare"
  width={1152}
  height={1440}
  className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl lg:max-h-[600px]"
/>            <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-background p-4 shadow-lg sm:-left-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent"><Star className="h-6 w-6 fill-current" /></span>
              <div>
                <p className="font-bold text-primary">Trusted Dental Care</p>
                <p className="text-sm text-muted-foreground">Gentle care for every smile</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2">
<img
  src="/images/intro.jpg"
  alt="Modern DentalCare treatment room"
  width={1472}
  height={1104}
  loading="lazy"
  className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-lg"
/>          <div>
            <Eyebrow>ABOUT US</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold text-primary md:text-4xl">Welcome to DentalCare</h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              At DentalCare, we believe great dental care should feel comfortable, honest and personal. Our team combines clinical expertise with modern technology to deliver treatment you can trust.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Every visit begins with listening. We take time to understand your needs, explain your options clearly and make sure you feel at ease from the moment you walk in.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Quality treatment", "Patient comfort", "Hygienic environment", "Transparent advice"].map((t) => (
                <li key={t} className="flex items-center gap-2 font-medium text-foreground"><ShieldCheck className="h-5 w-5 text-accent" />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Treatments */}
      <section id="treatments" className="bg-muted py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>OUR TREATMENTS</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold text-primary md:text-4xl">Complete Care for Your Smile</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {treatments.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-background p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="grid h-14 w-14 place-items-center rounded-xl bg-accent/10 text-accent"><Icon className="h-7 w-7" strokeWidth={1.6} /></span>
                <h3 className="mt-5 text-lg font-bold text-primary">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DoctorsSection />

      {/* Why choose us */}
      <section id="why" className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>WHY CHOOSE US</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold text-primary md:text-4xl">Care You Can Count On</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-border p-7 text-center transition hover:border-accent hover:shadow-md">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="h-6 w-6" strokeWidth={1.6} /></span>
                <h3 className="mt-5 font-bold text-primary">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-secondary px-8 py-16 text-center md:px-16">
          <h2 className="text-3xl font-extrabold text-secondary-foreground md:text-4xl">Ready for a Healthier, Brighter Smile?</h2>
          <p className="mx-auto mt-4 max-w-xl text-secondary-foreground/80">Book your visit with one of our experienced dentists today. It only takes a minute.</p>
          <Link {...bookingLink} className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-semibold text-accent-foreground shadow-md transition hover:brightness-95">
            Book Appointment <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

    </div>
  );
}
