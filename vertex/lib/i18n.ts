export type Locale = "es" | "en";

export const locales: Locale[] = ["es", "en"];

export function isLocale(value: string): value is Locale {
  return value === "es" || value === "en";
}

export const dictionaries = {
  es: {
    skip: "Saltar al contenido",
    brandTagline: "Fullstack · .NET · Web · IA verificada",
    navServices: "Servicios",
    navProcess: "Proceso",
    navAgent: "Agente IA",
    navPricing: "Precios",
    navContracts: "Contratos",
    navPortfolio: "Portafolio",
    navContact: "Contacto",
    heroKicker: "VERTEX · desde Cuba para vender en todo el mundo",
    heroTitle: "Servicios fullstack que construyen, reparan y escalan tu software.",
    heroLead:
      "Desarrollo web, .NET, automatización, diseño de sistemas, integraciones y IA verificada. Página escalable con agente propio que califica, recomienda, prepara propuesta y ayuda a cerrar dentro de reglas; humano en el loop.",
    ctaQuote: "Pedir presupuesto",
    ctaAgent: "Hablar con el agente",
    ctaPortfolio: "Ver portafolio",
    servicesTitle: "Servicios",
    servicesLead:
      "Fullstack seriamente: frontend, backend, base de datos, APIs, auth, integraciones, despliegue, pruebas, docs y mantenimiento. También .NET, automatización y diseño de sistemas.",
    stackTitle: "Stack propio de VERTEX",
    stackLead:
      "TypeScript + React + Next.js + Tailwind + shadcn-style UI + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD + IA verificada. También servicios .NET para clientes.",
    agentTitle: "COO Digital / agente de ventas con IA",
    agentLead:
      "No es un CEO autónomo. Es un agente verificado que responde con tu KB, califica, recomienda, prepara order form y puesta en marcha; no firma, no cobra solo, no inventa, no activa módulos sin testing.",
    processTitle: "Proceso de trabajo",
    processLead:
      "Entrada → discovery → requisitos → aceptación → arquitectura → backlog → construcción → QA/testing previo → staging → UAT → puesta en marcha/commissioning → activación → evidencia → soporte.",
    commissioningTitle: "Puesta en marcha y testing previo",
    commissioningLead:
      "Funcionalidades o módulos se habilitan según solicitud solo si pasan testing previo, staging, UAT, commissioning, evidencia y rollback; feature flags y auditoría.",
    pricingTitle: "Precios",
    pricingLead:
      "Precios según ofertas reales verificadas del mercado internacional; no inventamos cifras. Horario o proyecto fijo con alcance congelado; pago anticipado verificado; hitos; cambios por orden escrita.",
    pricingNoFake: "Sin precio público inventado. Cotización individual.",
    contractsTitle: "Contratos y términos",
    contractsLead:
      "Términos propios de VERTEX; no se aceptan términos del cliente. Order form + scope + exclusiones + calendario + aceptación + pago + testing + puesta en marcha + cambios + remedias. No es asesoría legal; revisar con abogado.",
    ownTerms: "Términos propios, no los del cliente.",
    complianceTitle: "Compromiso medible",
    complianceLead:
      "VERTEX se compromete a entregar alcance acordado dentro de criterios de aceptación y calendario si se cumplen condiciones, pagos, accesos, respuestas, sin cambios no aprobados y sin fuerza mayor; remedias por incumplimiento. No garantiza resultados de negocio fuera de control.",
    portfolioTitle: "Portafolio amdev",
    portfolioLead:
      "Proyectos reales verificados. No se publican secretos, privado, AMUI Pro, datos de clientes. No inflar estado.",
    amuiTitle: "AMUI framework",
    amuiLead:
      "AMUI es CSS/JS propio sin npm/build/shadcn; canónico en /amdev/amui. VERTEX app usa TS/React/Next/Tailwind/shadcn-style separado. No se reescribe AMUI sin tarea concreta.",
    contactTitle: "Construir VERTEX / pedir presupuesto",
    contactLead:
      "Online sales requiere proveedor de pago real verificado + webhook + legal + impuestos + Cuba/worldwide. Este scaffold no procesa pagos realmente; no cobra ni cierra proyecto sin verificación.",
    orderTitle: "Order form",
    orderLead:
      "Crea orden borrador con alcance, términos propios, pago anticipado pendiente, testing previo y puesta en marcha. No es pago ni contrato firmado.",
    footerLegal:
      "No es asesoría legal. Revisar términos, privacidad, impuestos, pagos, propiedad intelectual, Cuba/worldwide con abogado y proveedor real.",
    services: [
      {
        title: "Desarrollo web fullstack",
        body: "Landings, sitios, web apps, paneles, APIs, auth, DB, integraciones, CRM, pagos, SEO/performance, accesibilidad, deploy.",
      },
      {
        title: ".NET",
        body: "Servicios .NET, APIs, sistemas internos, migraciones, integraciones; stack propio VERTEX sigue siendo Next/TS.",
      },
      {
        title: "Automatización",
        body: "Workflows, integraciones, notificaciones, CRM, docs, tareas, IA verificada; no automatizar sin control ni auditoría.",
      },
      {
        title: "Diseño de sistemas",
        body: "Arquitectura, modelo de datos, módulos, escalabilidad, seguridad, CI/CD, observabilidad, roadmap, proceso.",
      },
      {
        title: "IA verificada",
        body: "Agentes, RAG, KB, tool use, reglas, evaluación, no alucinaciones, humano en loop; no CEO autónomo.",
      },
      {
        title: "App escalable",
        body: "Next.js + TS + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD; feature flags; commissioning; escalable.",
      },
    ],
  },
  en: {
    skip: "Skip to content",
    brandTagline: "Fullstack · .NET · Web · Verified AI",
    navServices: "Services",
    navProcess: "Process",
    navAgent: "AI agent",
    navPricing: "Pricing",
    navContracts: "Contracts",
    navPortfolio: "Portfolio",
    navContact: "Contact",
    heroKicker: "VERTEX · from Cuba selling worldwide",
    heroTitle: "Fullstack services that build, fix, and scale your software.",
    heroLead:
      "Web development, .NET, automation, systems design, integrations, verified AI. Scalable page with proprietary agent that qualifies, recommends, prepares proposals, helps close within rules; human in the loop.",
    ctaQuote: "Request quote",
    ctaAgent: "Talk to agent",
    ctaPortfolio: "View portfolio",
    servicesTitle: "Services",
    servicesLead:
      "Serious fullstack: frontend, backend, database, APIs, auth, integrations, deployment, tests, docs, maintenance. Also .NET, automation, systems design.",
    stackTitle: "VERTEX stack",
    stackLead:
      "TypeScript + React + Next.js + Tailwind + shadcn-style UI + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD + verified AI. .NET for clients too.",
    agentTitle: "Digital COO / AI sales agent",
    agentLead:
      "Not an autonomous CEO. Verified agent answers with your KB, qualifies, recommends, prepares order form and commissioning; does not sign, charge alone, invent, enable modules without testing.",
    processTitle: "Working process",
    processLead:
      "Intake → discovery → requirements → acceptance → architecture → backlog → build → QA/pre-testing → staging → UAT → commissioning → activation → evidence → support.",
    commissioningTitle: "Commissioning & pre-testing",
    commissioningLead:
      "Features/modules are enabled on request only if pre-testing, staging, UAT, commissioning, evidence, rollback; feature flags and audit.",
    pricingTitle: "Pricing",
    pricingLead:
      "Pricing follows verified real international market offers; no invented numbers. Hourly or fixed project with frozen scope; verified advance; milestones; changes by written order.",
    pricingNoFake: "No invented public price. Individual quote.",
    contractsTitle: "Contracts & terms",
    contractsLead:
      "VERTEX proprietary terms; client terms not accepted. Order form + scope + exclusions + calendar + acceptance + payment + testing + commissioning + changes + remedies. Not legal advice; check with a lawyer.",
    ownTerms: "Proprietary terms, not client's.",
    complianceTitle: "Measurable commitment",
    complianceLead:
      "VERTEX commits to delivering agreed scope within acceptance criteria and calendar if conditions, payments, access, responses are met, no unapproved changes, no force majeure; remedies for breach. No guarantee of outcomes outside control.",
    portfolioTitle: "amdev portfolio",
    portfolioLead:
      "Verified real projects. No secrets, private files, AMUI Pro, client data. No inflated status.",
    amuiTitle: "AMUI framework",
    amuiLead:
      "AMUI is proprietary CSS/JS without npm/build/shadcn; canonical /amdev/amui. VERTEX app uses TS/React/Next/Tailwind/shadcn-style separately. AMUI not rewritten without concrete task.",
    contactTitle: "Build VERTEX / request quote",
    contactLead:
      "Online sales require real verified payment provider + webhook + legal + tax + Cuba/worldwide. This scaffold does not process real payment; does not charge or close project without verification.",
    orderTitle: "Order form",
    orderLead:
      "Creates draft order with scope, proprietary terms, pending advance, pre-testing, commissioning. Not payment or signed contract.",
    footerLegal:
      "Not legal advice. Review terms, privacy, taxes, payments, IP, Cuba/worldwide with lawyer and real provider.",
    services: [
      {
        title: "Fullstack web development",
        body: "Landings, sites, web apps, dashboards, APIs, auth, DB, integrations, CRM, payments, SEO/performance, accessibility, deploy.",
      },
      {
        title: ".NET",
        body: ".NET services, APIs, internal systems, migrations, integrations; VERTEX own stack remains Next/TS.",
      },
      {
        title: "Automation",
        body: "Workflows, integrations, notifications, CRM, docs, tasks, verified AI; no automation without control/audit.",
      },
      {
        title: "Systems design",
        body: "Architecture, data model, modules, scalability, security, CI/CD, observability, roadmap, process.",
      },
      {
        title: "Verified AI",
        body: "Agents, RAG, KB, tool use, rules, evaluation, no hallucinations, human in loop; no autonomous CEO.",
      },
      {
        title: "Scalable app",
        body: "Next.js + TS + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD; feature flags; commissioning; scalable.",
      },
    ],
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: string): Dictionary {
  return isLocale(locale) ? dictionaries[locale] : dictionaries.es;
}
