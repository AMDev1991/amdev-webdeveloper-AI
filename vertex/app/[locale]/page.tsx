import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatWidget } from "@/components/chat-widget";
import { OrderForm } from "@/components/order-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getDictionary, isLocale, locales } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const stack = [
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind",
  "shadcn/ui",
  "PostgreSQL",
  "Drizzle",
  "Prisma optional",
  "Zod",
  "Vitest",
  "Playwright",
  "CI/CD",
  "IA verificada",
  ".NET",
];

const processSteps = [
  "Entrada / scope",
  "Discovery",
  "Requisitos + aceptación",
  "Arquitectura",
  "Backlog + calendario",
  "Construcción",
  "QA testing previo",
  "Staging",
  "UAT",
  "Puesta en marcha",
  "Feature flags",
  "Evidencia + soporte",
];

const portfolio = [
  {
    name: "AMUI",
    body: "Framework CSS propio sin npm/build; componentes, packs Pro, legal, servidor de acceso, plantillas. No reescribir sin tarea concreta.",
  },
  {
    name: "VERTEX",
    body: "Marca propia; app escalable; antes existía página estática bilingüe. Este scaffold no afirma checkout real.",
  },
  {
    name: "wdevAI",
    body: "IDE web propio, editor, preview, consola, frameworks locales, asistente IA, HTML único.",
  },
  {
    name: "Finora",
    body: "Finanzas/operaciones para MIPYMES, offline-first, POS, inventario, core TS; validación F0/F1.",
  },
  {
    name: "GASO",
    body: "App web multitenant de combustible/flota/cupos/tarjetas/auditoría; no prometer más que lo verificado.",
  },
  {
    name: "AMFrame",
    body: "Compilador/framework local, build, i18n; no confundir con AMUI CSS.",
  },
  {
    name: "amdev site",
    body: "Web ES/EN, cursos, portafolio, suite, AMFrame dist.",
  },
  {
    name: "AMDev projects",
    body: "AMUI, wdevAI, Finora, GASO, AMFrame, VERTEX, cursos, recursos, Finora apps/core/shared/web, combustible, etc.",
  },
];

export default async function VertexPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();

  const t = getDictionary(params.locale);
  const locale = params.locale;

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <section className="py-16 lg:py-24">
          <Badge className="mb-5">{t.heroKicker}</Badge>
          <h1 className="max-w-5xl text-4xl font-black tracking-tight sm:text-6xl">
            {t.heroTitle}
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-muted-foreground">{t.heroLead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <a href="#order">{t.ctaQuote}</a>
            </Button>
            <Button asChild variant="outline">
              <a href="#agent">{t.ctaAgent}</a>
            </Button>
            <Button asChild variant="ghost">
              <a href="#portfolio">{t.ctaPortfolio}</a>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {stack.map((item) => (
              <Badge key={item} variant="outline">
                {item}
              </Badge>
            ))}
          </div>
        </section>

        <Separator />

        <section id="services" className="py-14">
          <h2 className="text-3xl font-black">{t.servicesTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.servicesLead}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {t.services.map((service) => (
              <Card key={service.title}>
                <CardHeader>
                  <CardTitle>{service.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{service.body}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="stack" className="py-14">
          <h2 className="text-3xl font-black">{t.stackTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.stackLead}</p>
        </section>

        <Separator />

        <section id="agent" className="py-14">
          <h2 className="text-3xl font-black">{t.agentTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.agentLead}</p>
          <div className="mt-8 max-w-3xl">
            <ChatWidget locale={locale} />
          </div>
        </section>

        <Separator />

        <section id="process" className="py-14">
          <h2 className="text-3xl font-black">{t.processTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.processLead}</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((step, index) => (
              <li key={step}>
                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <span className="text-sm font-black text-primary">{String(index + 1).padStart(2, "0")}</span>
                    <span className="text-sm">{step}</span>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.commissioningTitle}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{t.commissioningLead}</CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        <section id="pricing" className="py-14">
          <h2 className="text-3xl font-black">{t.pricingTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.pricingLead}</p>
          <Badge className="mt-5" variant="outline">{t.pricingNoFake}</Badge>
        </section>

        <Separator />

        <section id="contracts" className="py-14">
          <h2 className="text-3xl font-black">{t.contractsTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.contractsLead}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t.ownTerms}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                VERTEX terms, not client terms. No hidden scope. No silent feature activation. No fake payment. No autonomous CEO.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t.complianceTitle}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{t.complianceLead}</CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        <section id="portfolio" className="py-14">
          <h2 className="text-3xl font-black">{t.portfolioTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.portfolioLead}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {portfolio.map((project) => (
              <Card key={project.name}>
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{project.body}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="amui" className="py-14">
          <h2 className="text-3xl font-black">{t.amuiTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.amuiLead}</p>
        </section>

        <Separator />

        <section id="order" className="py-14">
          <h2 className="text-3xl font-black">{t.contactTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">{t.contactLead}</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            <Card>
              <CardHeader>
                <CardTitle>{t.orderTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{t.orderLead}</p>
                <Separator className="my-4" />
                <p className="text-sm text-muted-foreground">
                  No real payment provider is configured in this scaffold. No online payment, no signed contract, no project start, no feature activation until verified externally.
                </p>
              </CardContent>
            </Card>
            <OrderForm locale={locale} />
          </div>
        </section>

        <div className="mt-8 text-center">
          <Button asChild variant="outline">
            <Link href={locale === "es" ? "/en" : "/es"}>{locale === "es" ? "English" : "Español"}</Link>
          </Button>
        </div>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
