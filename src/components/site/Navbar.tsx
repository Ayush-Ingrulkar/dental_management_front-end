import { Menu, X, LogOut } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  bookingLinkOptions,
  clearSession,
  isAdmin,
  useSession,
} from "@/services/authService";
import { Logo } from "./Logo";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const bookingLink = bookingLinkOptions(session);
  const admin = isAdmin(session);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const links = [
    { label: "Home", to: "/" },
    { label: admin ? "Doctor Management" : "Doctors", to: "/doctors" },
    { label: admin ? "Patients" : "Register", to: "/patients" },
    { label: "Availability", to: "/availability" },
    ...(session
      ? [
          {
            label: admin ? "Appointments" : "My Appointments",
            to: "/appointments",
          },
        ]
      : []),
    ...(admin ? [{ label: "Dashboard", to: "/admin" }] : []),
  ] as const;

  const signOut = () => {
    clearSession();
    qc.clear();
    setOpen(false);
    navigate({ to: "/" });
  };

  const account = session ? (
    <Button variant="ghost" onClick={signOut} className="text-primary">
      <LogOut /> Sign out
    </Button>
  ) : (
    <Link
      to="/login"
      onClick={() => setOpen(false)}
      className="py-3 text-sm font-semibold text-primary"
    >
      Admin / Patient Login
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <nav className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Logo />

        {/* Desktop Navigation */}
        <ul className="hidden items-center gap-5 xl:flex">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                to={l.to}
                activeOptions={{ exact: true }}
                className="nav-link text-sm font-medium text-foreground"
                activeProps={{ className: "nav-link active" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 items-center gap-4 xl:flex">
          {account}

          <Link
            {...bookingLink}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition hover:brightness-95"
          >
            Book Appointment
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="text-primary xl:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </nav>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-border bg-background px-5 pb-5 xl:hidden">
          <ul className="flex flex-col py-2">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: true }}
                  className="mobile-nav-link block py-3 font-medium text-foreground"
                  activeProps={{ className: "mobile-nav-link active" }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {account}

            <Link
              {...bookingLink}
              onClick={() => setOpen(false)}
              className="rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      )}

      {/* Navbar Animation */}
      <style>{`
  .nav-link {
    position: relative;
    display: inline-block;
    padding: 8px 0;
    transform: scale(1);
    transform-origin: center;
    transition:
      color 300ms ease,
      transform 300ms ease;
  }

  .nav-link::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: var(--accent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 350ms ease;
  }

  /* Hover animation */
  .nav-link:hover {
    color: var(--accent);
    transform: scale(1.10);
  }

  .nav-link:hover::after {
    transform: scaleX(1);
  }

  /* Active page: underline only, no permanent orange text */
 .nav-link.active::after {
  transform: scaleX(0);
}

.nav-link.active {
  color: inherit;
}

  /* Mobile navigation */
  .mobile-nav-link {
    position: relative;
    transition:
      color 300ms ease,
      padding-left 300ms ease;
  }

  .mobile-nav-link::after {
    content: "";
    display: block;
    width: 0;
    height: 2px;
    background-color: var(--accent);
    transition: width 350ms ease;
  }

  .mobile-nav-link:hover,
  .mobile-nav-link.active {
    color: var(--accent);
  }

  .mobile-nav-link:hover {
    padding-left: 6px;
  }

  .mobile-nav-link:hover::after,
  .mobile-nav-link.active::after {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .nav-link,
    .nav-link::after,
    .mobile-nav-link,
    .mobile-nav-link::after {
      transition: none;
    }
  }
`}</style>
    </header>
  );
}