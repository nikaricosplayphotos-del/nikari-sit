"use client";

import { useState } from "react";
import { ThemePicker } from "@/components/theme/ThemePicker";
import { useTheme } from "@/contexts/ThemeContext";

/**
 * Theme preview / design-system playground.
 *
 * Every element here is driven exclusively by semantic tokens (Tailwind
 * utilities mapped to CSS variables, or `var(--token)`), so it re-skins live
 * with the active theme. Use it to audit any theme across the core surfaces.
 */

const TOKEN_TILES: Array<{ label: string; cls: string; text?: string }> = [
  { label: "background", cls: "bg-background", text: "text-foreground" },
  { label: "surface", cls: "bg-surface", text: "text-foreground" },
  { label: "surface-elevated", cls: "bg-surface-elevated", text: "text-foreground" },
  { label: "primary", cls: "bg-primary", text: "text-white" },
  { label: "secondary", cls: "bg-secondary", text: "text-white" },
  { label: "accent", cls: "bg-accent", text: "text-[var(--accent-ink)]" },
  { label: "success", cls: "bg-success", text: "text-black" },
  { label: "warning", cls: "bg-warning", text: "text-black" },
  { label: "error", cls: "bg-error", text: "text-white" },
  { label: "info", cls: "bg-info", text: "text-black" },
];

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-lg font-black uppercase tracking-[0.14em] text-foreground">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

export default function ThemePreviewPage() {
  const { definition } = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("invalid@");
  const emailValid = /.+@.+\..+/.test(email);

  return (
    <div className="section-shell flex flex-col gap-10 py-24">
      {/* page heading + live picker */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.24em] text-gradient-accent">Design System</p>
          <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">Theme Preview</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Tema ativo: <span className="font-semibold text-foreground">{definition.name}</span> — {definition.personality}
          </p>
        </div>
        <ThemePicker />
      </header>

      {/* semantic tokens */}
      <Section title="Semantic tokens" subtitle="Cada bloco usa apenas tokens — nenhuma cor fixa.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TOKEN_TILES.map((t) => (
            <div key={t.label} className={`flex h-20 flex-col justify-between rounded-xl border border-border p-3 ${t.cls}`}>
              <span className={`text-xs font-semibold ${t.text ?? "text-foreground"}`}>{t.label}</span>
              <span className={`font-mono text-[0.625rem] ${t.text ?? "text-foreground"} opacity-80`}>--color-{t.label}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* navbar */}
      <Section title="Navbar">
        <div className="site-chrome flex items-center gap-4 rounded-xl border border-border px-4 py-3">
          <span className="font-display text-sm font-black tracking-[0.18em] text-foreground">NIKARI</span>
          <nav className="ml-auto hidden items-center gap-5 text-sm text-foreground/70 sm:flex">
            <span className="hover:text-foreground">Galeria</span>
            <span className="hover:text-foreground">Eventos</span>
            <span className="hover:text-foreground">Ensaios</span>
          </nav>
          <button type="button" className="neon-button neon-button-sm rounded-full">
            Contato
          </button>
        </div>
      </Section>

      {/* hero */}
      <Section title="Hero">
        <div className="glass-panel relative overflow-hidden rounded-2xl p-8 sm:p-12">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-muted">Cosplay Photography</p>
          <h3 className="mt-3 max-w-2xl text-balance font-display text-4xl font-black leading-tight text-gradient-hero">
            Onde personagens ganham vida
          </h3>
          <p className="mt-4 max-w-lg text-sm text-body">
            Retratos cinematográficos de cosplay para convenções, estúdio e ensaios autorais — com curadoria visual premium.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="neon-button rounded-xl px-5 py-2.5 text-sm">
              Ver portfólio
            </button>
            <button
              type="button"
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/50"
            >
              Reservar sessão
            </button>
          </div>
        </div>
      </Section>

      {/* gallery cards */}
      <Section title="Gallery cards" subtitle="Mat neutro (--photo-mat) garante que a UI nunca compete com a foto.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <article
              key={i}
              className="group glass-panel public-interactive-card relative overflow-hidden rounded-xl hover:border-accent/30"
            >
              <div className="relative aspect-[3/4] w-full bg-[var(--photo-mat)]">
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--photo-mat)_92%,transparent)] to-transparent p-2.5">
                  <span className="text-xs font-semibold text-white/90">Foto {i + 1}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* buttons */}
      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="neon-button rounded-xl px-5 py-2.5 text-sm">
            Accent / CTA
          </button>
          <button type="button" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white">
            Primary
          </button>
          <button type="button" className="rounded-xl bg-secondary px-5 py-2.5 text-sm font-bold text-white">
            Secondary
          </button>
          <button
            type="button"
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/50"
          >
            Ghost
          </button>
          <button type="button" disabled className="neon-button rounded-xl px-5 py-2.5 text-sm">
            Disabled
          </button>
        </div>
      </Section>

      {/* forms */}
      <Section title="Forms & validation">
        <div className="glass-panel grid gap-5 rounded-2xl p-6 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Nome</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="accent-focus rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted"
            />
            {name.trim() ? (
              <span className="flex items-center gap-1 text-xs text-[var(--success)]">Tudo certo</span>
            ) : (
              <span className="text-xs text-muted">Campo obrigatório</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">E-mail</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              className="rounded-lg border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
              style={{ borderColor: emailValid ? "var(--success)" : "var(--error)" }}
            />
            <span className="text-xs" style={{ color: emailValid ? "var(--success)" : "var(--error)" }}>
              {emailValid ? "E-mail válido" : "Formato de e-mail inválido"}
            </span>
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Mensagem</span>
            <textarea
              rows={3}
              placeholder="Conte sobre seu projeto de cosplay…"
              className="accent-focus resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted"
            />
          </label>

          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <span className="rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--success)]">
              Sucesso
            </span>
            <span className="rounded-md border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--warning)]">
              Aviso
            </span>
            <span className="rounded-md border border-[var(--error)]/40 bg-[var(--error)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--error)]">
              Erro
            </span>
            <span className="rounded-md border border-[var(--info)]/40 bg-[var(--info)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--info)]">
              Info
            </span>
          </div>
        </div>
      </Section>

      {/* footer */}
      <Section title="Footer">
        <footer className="rounded-xl border-t border-border bg-background/80 p-6">
          <div className="flex flex-col gap-2 text-sm text-foreground/45 md:flex-row md:items-center md:justify-between">
            <p className="font-display text-xs uppercase tracking-[0.24em] text-gradient-accent">NIKARI Photography Platform</p>
            <p>Cosplay, eventos e ensaios com curadoria visual premium.</p>
          </div>
        </footer>
      </Section>
    </div>
  );
}
