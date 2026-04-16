"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "../lib/storage";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: "⊞" },
  { href: "/students", label: "Students", icon: "👤" },
  { href: "/schedule", label: "Schedule", icon: "📅" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: "rgba(247,249,249,0.80)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: "1px solid #E0E6E8",
        boxShadow: "0 2px 16px 0 rgba(110,193,195,0.10)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
            style={{ background: "linear-gradient(135deg,#6EC1C3,#D9A441)" }}
          >
            G
          </span>
          <span className="font-semibold text-text-dark text-lg tracking-tight group-hover:text-primary transition-colors">
            Golden<span className="text-primary">Goals</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "text-white shadow-md"
                    : "text-text-medium hover:text-primary hover:bg-primary/10"
                }`}
                style={
                  active
                    ? {
                        background:
                          "linear-gradient(135deg,#6EC1C3 0%,#5AB0B2 100%)",
                        boxShadow:
                          "0 4px 12px rgba(110,193,195,0.40)",
                      }
                    : {}
                }
              >
                <span className="text-base">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-text-medium border border-border transition-all duration-200 hover:text-secondary hover:border-secondary"
          style={{
            boxShadow:
              "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
          }}
        >
          <span>⎋</span>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* Mobile nav */}
      <div className="sm:hidden flex border-t border-border-light">
        {NAV_LINKS.map(({ href, label, icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${
                active ? "text-primary" : "text-text-muted"
              }`}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
