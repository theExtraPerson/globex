"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, Menu, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { ButtonLink } from "@/design-system/button";
import { Avatar } from "@/design-system/panel";

const services = [
  { href: "/services/air-freight", label: "Air Freight" },
  { href: "/services/sea-freight", label: "Sea Freight" },
  { href: "/shop-for-me", label: "Shop for Me" },
  { href: "/calculator", label: "Shipping Calculator" },
];

const support = [
  { href: "/help", label: "Help Centre" },
  { href: "/track", label: "Track a Shipment" },
  { href: "/contact", label: "Contact Us" },
];

function Dropdown({ label, items, active }: { label: string; items: { href: string; label: string }[]; active: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 rounded px-2 py-2 text-sm font-bold transition-colors hover:text-brand-600",
          active ? "text-brand-600" : "text-navy-900",
        )}
      >
        {label}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            role="menu"
            className="absolute left-0 top-full z-40 w-52 rounded-card border border-steel-100 bg-white py-1.5 shadow-3"
          >
            {items.map((item) => (
              <li key={item.href} role="none">
                <Link
                  role="menuitem"
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-sea-100 hover:text-brand-600"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PublicHeader() {
  const pathname = usePathname();
  const { user } = useGlobex();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 bg-white transition-shadow", scrolled ? "shadow-2" : "shadow-1")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Globex home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/globex_logo.jpg" alt="" className="size-10 rounded-full object-cover" />
          <span className="leading-none">
            <span className="block text-xl font-extrabold tracking-tight">
              <span className="text-navy-900">Glob</span>
              <span className="text-brand-500">Ex</span>
            </span>
            <span className="block text-[9px] font-bold tracking-[0.18em] text-steel-500 uppercase">Global Express Services</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={cn("rounded px-2 py-2 text-sm font-bold hover:text-brand-600", pathname === "/" ? "text-brand-600" : "text-navy-900")}>
            Home
          </Link>
          <Dropdown label="Services" items={services} active={isActive("/services") || isActive("/calculator") || isActive("/shop-for-me")} />
          <Link href="/track" className={cn("rounded px-2 py-2 text-sm font-bold hover:text-brand-600", isActive("/track") ? "text-brand-600" : "text-navy-900")}>
            Track
          </Link>
          <Dropdown label="Support" items={support} active={isActive("/help") || isActive("/contact")} />
          <Link href="/about" className={cn("rounded px-2 py-2 text-sm font-bold hover:text-brand-600", isActive("/about") ? "text-brand-600" : "text-navy-900")}>
            About Us
          </Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <ButtonLink href="/app" variant="outline" size="sm" className="rounded-full">
                <Avatar name={user.name} size="sm" className="-ml-1 size-6" /> My Account
              </ButtonLink>
              <button
                onClick={() => store.logout()}
                className="brand-gradient inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white hover:brightness-105"
              >
                <LogOut className="size-4" aria-hidden /> Logout
              </button>
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="outline" size="sm" className="rounded-full">
                <User className="size-4" aria-hidden /> Login
              </ButtonLink>
              <ButtonLink href="/register" size="sm" className="rounded-full">
                Register
              </ButtonLink>
            </>
          )}
        </div>

        <button
          className="flex size-10 items-center justify-center rounded-input text-navy-900 hover:bg-sea-100 lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-steel-100 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {[{ href: "/", label: "Home" }, ...services, { href: "/track", label: "Track a Shipment" }, ...support, { href: "/about", label: "About Us" }].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block rounded-input px-3 py-2.5 text-sm font-bold",
                    isActive(item.href) ? "bg-brand-50 text-brand-600" : "text-navy-900 hover:bg-sea-100",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex gap-2 pt-2">
                {user ? (
                  <>
                    <ButtonLink href="/app" variant="outline" className="flex-1">My Account</ButtonLink>
                    <ButtonLink href="/" variant="primary" className="flex-1" onClick={() => store.logout()}>Logout</ButtonLink>
                  </>
                ) : (
                  <>
                    <ButtonLink href="/login" variant="outline" className="flex-1">Login</ButtonLink>
                    <ButtonLink href="/register" className="flex-1">Register</ButtonLink>
                  </>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}