import type { Dictionary } from "@/lib/i18n";

export function SiteFooter({ t }: { t: Dictionary }) {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <span className="font-black text-foreground"><span className="text-primary">v</span>ertex</span>
        <span>Web Developer + AI · Fullstack · .NET · Automation · Systems · ES/EN · Cuba → Worldwide</span>
        <span>{t.footerLegal}</span>
      </div>
    </footer>
  );
}
