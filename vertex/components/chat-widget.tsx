"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/lib/i18n";

type Message = { role: "user" | "agent"; content: string; sources?: string[]; humanHandoff?: boolean };

const starters: Record<Locale, string[]> = {
  es: [
    "¿Qué servicios fullstack vendes?",
    "¿Puedes cerrar ventas online?",
    "¿Qué proceso de trabajo usas?",
    "¿Qué términos/pago pides?",
    "¿Eres humano o IA?",
  ],
  en: [
    "What fullstack services do you sell?",
    "Can you close sales online?",
    "What working process do you use?",
    "What terms/payment do you require?",
    "Are you human or AI?",
  ],
};

export function ChatWidget({ locale }: { locale: Locale }) {
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: "agent",
      content:
        locale === "es"
          ? "Soy el agente IA verificado de VERTEX. Respondo con fuentes de la KB; no invento precio, no firmo, no cobro, no activo módulos sin testing, y paso a humano lo sensible."
          : "I am VERTEX verified AI agent. I answer with KB sources; I do not invent price, sign, charge, enable modules without testing, and escalate sensitive items to a human.",
    },
  ]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;

    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setLoading(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, locale, history: messages.slice(-8) }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = (await response.json()) as Message & { answer?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: "agent",
          content: data.answer || data.content || "",
          sources: data.sources,
          humanHandoff: data.humanHandoff,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setMessages((prev) => [
        ...prev,
        {
          role: "agent",
          content:
            locale === "es"
              ? "No puedo verificar ahora. No inventaré. Pasa a humano o usa el order form con condiciones claras."
              : "I cannot verify right now. I will not invent. Escalate to a human or use the order form with clear conditions.",
          humanHandoff: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="border-b border-border p-4">
        <p className="font-bold">VERTEX Agent</p>
        <p className="text-xs text-muted-foreground">
          {locale === "es" ? "IA verificada · no CEO autónomo · no pago/firma automática" : "Verified AI · not autonomous CEO · no automatic payment/signing"}
        </p>
      </div>

      <div className="max-h-96 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "text-right" : "text-left"}>
            <div className={`inline-block rounded-lg px-3 py-2 text-sm ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {message.content}
            </div>
            {message.sources?.length ? (
              <div className="mt-1 text-xs text-muted-foreground">Sources: {message.sources.join(", ")}</div>
            ) : null}
            {message.humanHandoff ? (
              <div className="mt-1 text-xs text-muted-foreground">{locale === "es" ? "Requiere revisión humana." : "Requires human review."}</div>
            ) : null}
          </div>
        ))}
        {loading ? <div className="text-sm text-muted-foreground">…</div> : null}
        {error ? <div className="text-xs text-destructive">{error}</div> : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border p-3">
        {starters[locale].map((starter) => (
          <Button key={starter} type="button" variant="outline" size="sm" onClick={() => send(starter)} disabled={loading}>
            {starter}
          </Button>
        ))}
      </div>

      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send(input);
        }}
      >
        <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder={locale === "es" ? "Escribe tu pregunta…" : "Type your question…"} />
        <Button type="submit" disabled={loading || !input.trim()}>
          {locale === "es" ? "Enviar" : "Send"}
        </Button>
      </form>
    </div>
  );
}
