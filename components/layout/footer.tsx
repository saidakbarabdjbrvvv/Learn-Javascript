import Link from "next/link";

/**
 * Footer — platformaning pastki qismi.
 * Copyright, platforma tavsifi, va ixtiyoriy havolalar.
 * Responsive layout.
 * Requirements: 8.1, 8.3
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          {/* Brand and description */}
          <div className="flex flex-col items-center sm:items-start gap-1">
            <Link
              href="/"
              className="text-lg font-bold text-primary"
            >
              JSLearn
            </Link>
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              Interaktiv JavaScript o&apos;rganish platformasi — darslar, viktorinalar va mashqlar
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Foydalanish shartlari
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 border-t pt-4 text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} JSLearn. Barcha huquqlar himoyalangan.
          </p>
        </div>
      </div>
    </footer>
  );
}
