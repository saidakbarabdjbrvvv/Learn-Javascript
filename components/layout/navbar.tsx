"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuthStore } from "@/stores/auth-store";

const navLinks = [
  { href: "/lessons", label: "Darslar" },
  { href: "/dashboard", label: "Dashboard" },
];

/**
 * Navbar — Logo, navigatsiya linklari, theme toggle, auth tugmalari.
 * Responsive: hamburger menu on mobile (< 768px), full nav on desktop.
 * Requirements: 8.1, 8.3
 */
export function Navbar() {
  const { user, logout, isLoading } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4">
        {/* Logo */}
        <Link
          href="/"
          className="mr-6 flex items-center space-x-2 font-bold text-lg text-primary"
        >
          <span>JSLearn</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary text-muted-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Desktop Right Section */}
        <div className="hidden md:flex items-center space-x-2">
          <ThemeToggle />
          {user ? (
            <>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <User className="h-4 w-4" />
                {user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                disabled={isLoading}
              >
                <LogOut className="h-4 w-4 mr-1" />
                Chiqish
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Kirish</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Ro&apos;yxatdan o&apos;tish</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center space-x-2">
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menyuni ochish">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <SheetHeader>
                <SheetTitle className="text-left text-primary font-bold">
                  JSLearn
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-8 flex flex-col space-y-3">
                {user ? (
                  <>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {user.email}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      disabled={isLoading}
                    >
                      <LogOut className="h-4 w-4 mr-1" />
                      Chiqish
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      onClick={() => setMobileOpen(false)}
                    >
                      <Link href="/login">Kirish</Link>
                    </Button>
                    <Button
                      size="sm"
                      asChild
                      onClick={() => setMobileOpen(false)}
                    >
                      <Link href="/register">Ro&apos;yxatdan o&apos;tish</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
