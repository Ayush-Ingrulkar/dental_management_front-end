import { Link } from "@tanstack/react-router";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M7.5 3C5 3 3.5 5 3.5 7.5c0 2.2.8 3.6 1.5 5.5.6 1.8.8 4 1.3 6 .3 1.2.9 2 1.7 2 1.2 0 1.4-1.6 1.8-3.4.3-1.4.8-2.6 2.2-2.6s1.9 1.2 2.2 2.6c.4 1.8.6 3.4 1.8 3.4.8 0 1.4-.8 1.7-2 .5-2 .7-4.2 1.3-6 .7-1.9 1.5-3.3 1.5-5.5C20.5 5 19 3 16.5 3c-1.8 0-2.8 1-4.5 1S9.3 3 7.5 3Z" />
        </svg>
      </span>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-primary-foreground" : "text-primary"}`}>
        Dental<span className="text-accent">Care</span>
      </span>
    </Link>
  );
}
