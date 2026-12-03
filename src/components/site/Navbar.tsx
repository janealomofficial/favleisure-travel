"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Tours", href: "/tours" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
];

export function Navbar({ brandName = "FavLeisure Travel" }: { brandName?: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        openBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])"
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    const timer = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    }, 20);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKey);
      window.clearTimeout(timer);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[backdrop-filter] duration-200",
          scrolled ? "backdrop-blur-md" : "backdrop-blur-none"
        )}
      >
        <div className="mx-auto flex h-20 max-w-page items-center justify-between px-5 md:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/15 bg-ink/40 px-3.5 py-1.5 text-white backdrop-blur-md transition-colors hover:bg-ink/55"
          >
            <Image
              src="/logo.svg"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg"
            />
            <span className="whitespace-nowrap font-display text-base font-medium tracking-tight sm:text-lg">
              {brandName}
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 rounded-full border border-white/15 bg-ink/40 p-1.5 backdrop-blur-md lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[38px] items-center rounded-full px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-white/20 text-white"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:block">
            <Button
              href="/contact"
              variant="light"
              size="md"
              className="border border-line/60 shadow-sm"
            >
              Plan your trip
            </Button>
          </div>

          <button
            ref={openBtnRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-ink/40 text-white backdrop-blur-md hover:bg-ink/55 lg:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Rendered outside <header> so header backdrop-blur never traps fixed full-screen overlay */}
      {mobileOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col overflow-y-auto bg-white/95 px-6 py-5 text-ink backdrop-blur-xl lg:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-ink"
            >
              <Image
                src="/logo.svg"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg"
              />
              <span className="font-display text-xl font-medium">
                {brandName}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openBtnRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper/80 text-ink backdrop-blur-md hover:bg-mist"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile links" className="mt-10 flex flex-col gap-2.5">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[54px] items-center rounded-2xl border px-5 font-display text-2xl font-medium backdrop-blur-md transition-colors",
                    active
                      ? "border-fjord/25 bg-ink/[0.08] text-ink shadow-sm"
                      : "border-line/60 bg-mist/60 text-ink/80 hover:border-line hover:bg-mist hover:text-ink"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-6 pb-6">
            <Button
              href="/contact"
              variant="solid"
              size="lg"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Plan your trip
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
