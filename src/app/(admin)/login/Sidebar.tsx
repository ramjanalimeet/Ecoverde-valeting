"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "./actions";
import { Icons } from "./ui";

const NAV = [
  { href: "/login", label: "Overview", icon: "overview" },
  { href: "/login/leads", label: "Leads", icon: "leads", badge: true },
  { href: "/login/analytics", label: "Analytics", icon: "analytics" },
  { href: "/login/blog", label: "Journal", icon: "journal" },
  { href: "/login/settings", label: "Settings", icon: "settings" },
] as const;

function Brand() {
  return (
    <Link href="/login" className="brand">
      <span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="" />
      </span>
      <strong>ecoverde</strong>
    </Link>
  );
}

/** Dashboard frame: a sidebar on desktop, a top bar and bottom tab bar on phones. */
export default function Shell({ children, newLeads }: { children: ReactNode; newLeads: number }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/login" ? pathname === href : pathname.startsWith(href));
  const items = NAV.map((n) => ({ ...n, Icon: Icons[n.icon], count: "badge" in n && newLeads > 0 ? newLeads : 0 }));

  return (
    <div className="shell">
      <aside className="side" aria-label="Dashboard">
        <Brand />
        <nav aria-label="Main">
          <ul className="snav">
            {items.map(({ href, label, Icon, count }) => (
              <li key={href}>
                <Link href={href} aria-current={active(href) ? "page" : undefined}>
                  <Icon /> {label}
                  {count > 0 && <span className="nav__badge" aria-label={`${count} new`}>{count}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="side__foot">
          <a href="/" target="_blank" rel="noopener">View website ↗</a>
          <form action={signOut}>
            <button type="submit" className="side__out">
              <Icons.signout /> Sign out
            </button>
          </form>
        </div>
      </aside>

      <header className="topbar">
        <Brand />
        <a href="/" target="_blank" rel="noopener" className="topbar__site">Website ↗</a>
      </header>

      <main className="main">
        <div className="page">{children}</div>
      </main>

      <nav className="tabbar" aria-label="Main">
        {items.map(({ href, label, Icon, count }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>
            <Icon />
            {label}
            {count > 0 && <span className="nav__badge" aria-label={`${count} new`}>{count}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
