"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/lib/i18n";

const serviceOptions = [
  "fullstack web",
  ".NET",
  "automation",
  "systems design",
  "verified AI",
  "AMUI",
  "maintenance",
  "other",
];

export function OrderForm({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [status, setStatus] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      company: String(form.get("company") || ""),
      locale,
      projectType: String(form.get("projectType") || ""),
      service: String(form.get("service") || ""),
      scope: String(form.get("scope") || ""),
      stack: String(form.get("stack") || ""),
      budgetModel: String(form.get("budgetModel") || "unknown"),
      budget: String(form.get("budget") || ""),
      timeline: String(form.get("timeline") || ""),
      message: String(form.get("message") || ""),
      acceptedTerms: form.get("acceptedTerms") === "on",
      acceptedPayment: form.get("acceptedPayment") === "on",
      acceptedCommissioning: form.get("acceptedCommissioning") === "on",
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      if (!response.ok) throw new Error(text || `HTTP ${response.status}`);

      setStatus(es ? `Orden borrador creada. ${text}` : `Draft order created. ${text}`);
    } catch (error) {
      setStatus(es ? `No se pudo crear orden: ${error instanceof Error ? error.message : String(error)}` : `Could not create order: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <div className="grid gap-2">
        <Label htmlFor="name">{es ? "Nombre" : "Name"}</Label>
        <Input id="name" name="name" required autoComplete="name" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="company">{es ? "Empresa (opcional)" : "Company (optional)"}</Label>
        <Input id="company" name="company" autoComplete="organization" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="projectType">{es ? "Tipo de proyecto" : "Project type"}</Label>
        <Input id="projectType" name="projectType" required placeholder={es ? "web app, .NET, automatización…" : "web app, .NET, automation…"} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="service">{es ? "Servicio" : "Service"}</Label>
        <select id="service" name="service" required className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          {serviceOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="scope">{es ? "Alcance concreto" : "Concrete scope"}</Label>
        <Textarea id="scope" name="scope" required minLength={20} placeholder={es ? "Funcionalidades, módulos, exclusiones, aceptación, entregables…" : "Features, modules, exclusions, acceptance, deliverables…"} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="stack">Stack</Label>
        <Input id="stack" name="stack" defaultValue="TypeScript + React + Next.js + Tailwind + shadcn/ui + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="budgetModel">{es ? "Modelo" : "Model"}</Label>
          <select id="budgetModel" name="budgetModel" className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="unknown">unknown</option>
            <option value="hourly">{es ? "horario" : "hourly"}</option>
            <option value="fixed">{es ? "proyecto fijo" : "fixed project"}</option>
            <option value="retainer">retainer</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="budget">{es ? "Presupuesto (no inventado)" : "Budget (not invented)"}</Label>
          <Input id="budget" name="budget" placeholder={es ? "ej. según benchmark verificado" : "e.g. verified benchmark"} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="timeline">{es ? "Calendario / fechas" : "Calendar / dates"}</Label>
        <Input id="timeline" name="timeline" placeholder={es ? "hitos, fecha límite, condiciones…" : "milestones, deadline, conditions…"} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="message">{es ? "Notas" : "Notes"}</Label>
        <Textarea id="message" name="message" />
      </div>

      <label className="flex items-start gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="acceptedTerms" required className="mt-1" />
        <span>{es ? "Acepto términos propios de VERTEX; no acepto términos del cliente." : "I accept VERTEX proprietary terms; I do not impose client terms."}</span>
      </label>

      <label className="flex items-start gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="acceptedPayment" required className="mt-1" />
        <span>{es ? "Entiendo que no hay pago real configurado; pago anticipado verificado se requiere antes de iniciar." : "I understand no real payment is configured; verified advance is required before starting."}</span>
      </label>

      <label className="flex items-start gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="acceptedCommissioning" required className="mt-1" />
        <span>{es ? "Acepto testing previo, UAT, puesta en marcha, evidencia y activación condicionada." : "I accept pre-testing, UAT, commissioning, evidence, conditional activation."}</span>
      </label>

      <Button type="submit" disabled={submitting}>
        {submitting ? (es ? "Enviando…" : "Sending…") : es ? "Crear orden borrador" : "Create draft order"}
      </Button>

      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
    </form>
  );
}
