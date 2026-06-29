"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const navItems = [
  { href: "/manager", label: "Manager" },
  { href: "/employee", label: "Employee" }
];

export function AppShell({ children, eyebrow }: { children: ReactNode; eyebrow: string }) {
  const pathname = usePathname();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/manager" aria-label="ALUNAS manager dashboard">
          <span className="brand-mark">A</span>
          <span>
            <strong>ALUNAS</strong>
            <small>{eyebrow}</small>
          </span>
        </Link>
        <nav className="nav-pills" aria-label="Dashboard navigation">
          {navItems.map((item) => (
            <Link key={item.href} className={pathname === item.href ? "active" : ""} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
      <footer className="footer">
        <span>Built by me for 6 Subway stores across Birmingham.</span>
      </footer>
    </div>
  );
}
