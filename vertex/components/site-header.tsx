import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Dictionary, Locale } from "@/lib/i18n";

export function SiteHeader({ locale, t }: { locale: Locale; t: Dictionary }) {
  const otherLocale = locale === "es" ? "en" : "es";
  const otherLabel = locale === "es" ? "EN" : "ES";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href={`/${locale}`} className="font-black tracking-tight">
          <span className="text-primary">v</span>ertex
        </Link>
        <nav aria-label={locale === "es" ? "Principal" : "Main"} className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <a href="#services" className="hover:text-foreground">{t.navServices}</a>
          <a href="#process" className="hover:text-foreground">{t.navProcess}</a>
          <a href="#agent" className="hover:text-foreground">{t.navAgent}</a>
          <a href="#pricing" className="hover:text-foreground">{t.navPricing}</a>
          <a href="#contracts" className="hover:text-foreground">{t.navContracts}</a>
          <a href="#portfolio" className="hover:text-foreground">{t.navPortfolio}</a>
          <a href="#order" className="hover:text-foreground">{t.navContact}</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${otherLocale}`}>{otherLabel}</Link>
          </Button>
          <Button asChild size="sm">
            <a href="#order">{t.ctaQuote}</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
