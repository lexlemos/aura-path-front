"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  FileCheck2,
  Landmark,
  Menu,
  Scale,
  X,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Como Funciona", href: "#como-funciona" },
  { label: "Diferenciais", href: "#diferenciais" },
  { label: "Planos", href: "#planos" },
  { label: "Segurança & LGPD", href: "#seguranca" },
];

const DIFFERENTIALS = [
  {
    icon: Clock,
    title: "Menos tempo garimpando ementas",
    description:
      "Pergunte como em uma conversa e receba um panorama local, sem abrir dezenas de abas de tribunais.",
  },
  {
    icon: Landmark,
    title: "Leitura por Juiz e Vara",
    description:
      "Analisa o histórico do magistrado; quando há poucas decisões individuais, amplia automaticamente para o histórico da Vara.",
  },
  {
    icon: FileCheck2,
    title: "Cada afirmação tem processo de origem",
    description:
      "Em vez de texto solto, cada resposta traz o número e o link direto para conferência oficial.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Escolha a Vara e descreva o caso",
    description:
      "Selecione o tribunal e conte a situação sem precisar de número de processo ou expor dados do cliente.",
  },
  {
    number: "02",
    title: "Veja o padrão local",
    description:
      "A ferramenta cruza decisões públicas e resume a tendência de julgamento e os argumentos mais acolhidos.",
  },
  {
    number: "03",
    title: "Valide na fonte",
    description:
      "Abra os processos citados direto no tribunal antes de redigir sua peça.",
  },
];

const PLANS = [
  {
    name: "Gratuito",
    price: "R$ 0",
    period: "/mês",
    subtitle: "Para conhecer a ferramenta e testar casos pontuais.",
    features: [
      "25 consultas jurimétricas/mês",
      "Análise por Vara",
      "Links diretos para processos públicos",
    ],
    cta: "Começar grátis",
    highlighted: false,
  },
  {
    name: "Individual",
    price: "R$ 59",
    period: "/mês",
    badge: "Mais usado",
    subtitle: "Para advogados autônomos.",
    features: [
      "250 consultas jurimétricas/mês",
      "Filtro por Juiz e Vara",
      "Histórico de consultas",
      "Recarga extra quando precisar",
    ],
    cta: "Assinar Individual",
    highlighted: true,
  },
  {
    name: "Escritório",
    price: "R$ 179",
    period: "/mês",
    subtitle: "Para equipes e contencioso.",
    features: [
      "1.000 consultas jurimétricas/mês",
      "Múltiplos acessos",
      "Prioridade em novas Varas",
      "Suporte direto",
    ],
    cta: "Contratar para escritório",
    highlighted: false,
  },
];

const PREVIEW_FILTERS = ["TJSE", "2ª Vara Cível", "Direito do Consumidor"];

const PREVIEW_SOURCES = [
  "Proc. 0012345-67.2025.8.25.0001",
  "Proc. 0098765-43.2025.8.25.0001",
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#F4F2EC] font-ui flex flex-col selection:bg-[#D99B26]/25 selection:text-[#F4F2EC]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0D1117]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#F4F2EC] hover:opacity-90 transition-opacity"
          >
            <Scale
              className="w-4 h-4 text-[#D99B26]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="text-[15px] font-semibold tracking-tight">
              Aura Lex
            </span>
          </Link>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-xs font-medium text-[#9CA3AF]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#F4F2EC] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/sistema"
              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-md border border-white/[0.14] text-xs font-medium text-[#F4F2EC] hover:border-white/30 hover:bg-white/[0.04] transition-colors"
            >
              Entrar
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center p-1.5 rounded-md border border-white/[0.1] text-[#9CA3AF] hover:text-[#F4F2EC] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navegação móvel"
            className="md:hidden border-t border-white/[0.08] bg-[#0D1117] px-5 py-4 flex flex-col gap-3 text-sm text-[#9CA3AF]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#F4F2EC] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Seção 1: Hero */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 min-h-[80vh] py-12 lg:py-16 flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] gap-10 lg:gap-12 items-center">
            {/* Coluna Esquerda */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#9CA3AF]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#D99B26] shrink-0"
                  aria-hidden="true"
                />
                <span>JURIMETRIA • PROCESSOS PÚBLICOS</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-[-0.02em] leading-[1.08] text-[#F4F2EC]">
                Saiba como a Vara decide{" "}
                <span className="text-[#D99B26]">antes de protocolar.</span>
              </h1>

              <p className="text-[15px] sm:text-base text-[#9CA3AF] leading-relaxed max-w-xl">
                Consulte o padrão decisório de Juízes e Varas em linguagem
                natural e receba argumentos acompanhados do link direto para as
                sentenças públicas.
              </p>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    href="/sistema"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] font-semibold text-sm transition-colors"
                  >
                    <span>Testar consulta grátis</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>

                  <a
                    href="#planos"
                    className="text-sm font-medium text-[#9CA3AF] hover:text-[#F4F2EC] transition-colors underline-offset-4 hover:underline"
                  >
                    Ver planos
                  </a>
                </div>

                <p className="text-xs text-[#9CA3AF]">
                  Sem cartão de crédito • Acesso pelo navegador
                </p>
              </div>

              <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#9CA3AF]">
                <span>Fontes oficiais em cada resposta</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>Apenas dados públicos (LGPD)</span>
              </div>
            </div>

            {/* Coluna Direita: Prévia Realista da Interface */}
            <div className="min-w-0">
              <div className="rounded-lg border border-white/[0.08] bg-[#161C24] overflow-hidden">
                {/* Cabeçalho fino com pílulas de filtro */}
                <div className="px-4 py-3 border-b border-white/[0.08] bg-[#12171E] flex flex-wrap items-center gap-y-1.5 gap-x-2">
                  {PREVIEW_FILTERS.map((filter, index) => (
                    <div key={filter} className="inline-flex items-center gap-2">
                      {index > 0 && (
                        <span
                          aria-hidden="true"
                          className="text-white/20 text-xs select-none"
                        >
                          |
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-white/[0.08] bg-[#0D1117] text-[11px] font-medium text-[#F4F2EC]/90">
                        {filter}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Balão de pergunta do advogado */}
                <div className="p-4 sm:p-5 border-b border-white/[0.08]">
                  <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#9CA3AF] mb-2">
                    Consulta
                  </p>
                  <div className="rounded-md border border-white/[0.08] bg-[#0D1117] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#F4F2EC]">
                    &ldquo;Qual a tendência desta vara em negativação indevida
                    por dívida já paga?&rdquo;
                  </div>
                </div>

                {/* Resposta estruturada em 3 faixas limpas */}
                <div className="divide-y divide-white/[0.08]">
                  <div className="px-4 sm:px-5 py-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D99B26]">
                      Padrão decisório
                    </p>
                    <p className="text-[13px] leading-relaxed text-[#F4F2EC]/95">
                      Majoritariamente procedente (14 sentenças públicas
                      analisadas). Dano moral entre R$ 3.000 e R$ 6.000.
                    </p>
                  </div>

                  <div className="px-4 sm:px-5 py-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                      Argumento recorrente
                    </p>
                    <p className="text-[13px] leading-relaxed text-[#F4F2EC]/95">
                      Comprovação de quitação prévia e Súmula 359 do STJ.
                    </p>
                  </div>

                  <div className="px-4 sm:px-5 py-3.5 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                      Fontes verificáveis
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PREVIEW_SOURCES.map((source) => (
                        <Link
                          key={source}
                          href="/sistema"
                          className="inline-flex items-center gap-1 max-w-full px-2.5 py-1 rounded-md border border-white/[0.1] bg-[#0D1117] font-mono text-[11px] text-[#F4F2EC]/90 hover:border-[#D99B26]/70 hover:text-[#D99B26] transition-colors break-all sm:break-normal"
                        >
                          <span>{source} ↗</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Seção 2: Diferenciais (sem caixas fechadas) */}
        <section
          id="diferenciais"
          className="border-t border-white/[0.08] py-20 lg:py-24"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#D99B26]">
                DIFERENCIAIS
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] leading-[1.15] text-[#F4F2EC]">
                Feito para quem não pode arriscar jurisprudência inventada.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
              {DIFFERENTIALS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="border-t border-white/[0.08] pt-6 space-y-3.5"
                  >
                    <Icon
                      className="w-5 h-5 text-[#D99B26]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-semibold text-[#F4F2EC] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#9CA3AF] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Seção 3: Como Funciona (timeline horizontal no desktop, vertical no mobile) */}
        <section
          id="como-funciona"
          className="border-t border-white/[0.08] py-20 lg:py-24"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#D99B26]">
                  COMO FUNCIONA
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] leading-[1.15] text-[#F4F2EC]">
                  Da dúvida inicial à fundamentação em três passos
                </h2>
              </div>

              <Link
                href="/sistema"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D99B26] hover:text-[#e5ad3c] transition-colors shrink-0"
              >
                <span>Abrir plataforma →</span>
              </Link>
            </div>

            {/* Timeline */}
            <div className="relative">
              {/* Linha horizontal conectora no desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-[22px] left-0 right-0 h-px bg-white/[0.08]"
              />

              {/* Linha vertical conectora no mobile */}
              <div
                aria-hidden="true"
                className="md:hidden absolute top-2 bottom-2 left-[5px] w-px bg-white/[0.08]"
              />

              <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
                {STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="relative pl-7 md:pl-0 md:pt-12 space-y-2.5"
                  >
                    {/* Marcador na linha */}
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 md:top-[17px] h-[11px] w-[11px] rounded-full border border-[#D99B26] bg-[#0D1117]"
                    />

                    <span className="block font-serif text-3xl sm:text-4xl leading-none text-[#D99B26]">
                      {step.number}
                    </span>

                    <h3 className="text-base font-semibold text-[#F4F2EC] leading-snug pt-1">
                      {step.title}
                    </h3>

                    <p className="text-sm text-[#9CA3AF] leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Seção 4: Planos (única seção com 3 cards estruturados) */}
        <section
          id="planos"
          className="border-t border-white/[0.08] py-20 lg:py-24"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="max-w-xl space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#D99B26]">
                PLANOS
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] leading-[1.15] text-[#F4F2EC]">
                Escolha como começar
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-lg bg-[#161C24] p-7 flex flex-col justify-between border ${
                    plan.highlighted
                      ? "border-[#D99B26]"
                      : "border-white/[0.08]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#F4F2EC]">
                        {plan.name}
                      </h3>
                      {plan.badge && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-[#D99B26]/40 bg-[#D99B26]/10 text-[11px] font-medium text-[#D99B26]">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-1 tabular-nums">
                      <span className="text-3xl font-semibold tracking-tight text-[#F4F2EC]">
                        {plan.price}
                      </span>
                      <span className="text-sm text-[#9CA3AF]">
                        {plan.period}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm text-[#9CA3AF] leading-relaxed">
                      {plan.subtitle}
                    </p>

                    <ul className="mt-6 pt-6 border-t border-white/[0.08] space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm text-[#F4F2EC]/90"
                        >
                          <Check
                            className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="/sistema"
                    className={`mt-8 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                      plan.highlighted
                        ? "bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117]"
                        : "border border-white/[0.14] text-[#F4F2EC] hover:border-white/30 hover:bg-white/[0.04]"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Seção 5: Banner Final */}
        <section className="border-t border-white/[0.08] py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] leading-[1.15] text-[#F4F2EC] max-w-xl">
              Teste uma consulta real no seu próximo caso.
            </h2>

            <Link
              href="/sistema"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] font-semibold text-sm transition-colors shrink-0 self-start md:self-auto"
            >
              Criar conta gratuita
            </Link>
          </div>
        </section>
      </main>

      {/* Footer Institucional */}
      <footer
        id="seguranca"
        className="border-t border-white/[0.08] py-14"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Coluna 1 */}
          <div className="md:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-[#F4F2EC]">
              <Scale
                className="w-4 h-4 text-[#D99B26]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="text-[15px] font-semibold tracking-tight">
                Aura Lex
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-md">
              Análise exclusiva sobre processos públicos sem sigilo judicial
              (art. 189 do CPC). Dados via API DataJud/CNJ e portais oficiais
              dos tribunais.
            </p>
          </div>

          {/* Coluna 2: Navegação */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F2EC]">
              Navegação
            </h3>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li>
                <a
                  href="#como-funciona"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Como Funciona
                </a>
              </li>
              <li>
                <a
                  href="#diferenciais"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Diferenciais
                </a>
              </li>
              <li>
                <a
                  href="#planos"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Planos
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Institucional */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F2EC]">
              Institucional
            </h3>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li>
                <a
                  href="#seguranca"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Segurança &amp; LGPD
                </a>
              </li>
              <li>
                <a
                  href="#seguranca"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Termos de Uso
                </a>
              </li>
              <li>
                <a
                  href="#seguranca"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Política de Privacidade
                </a>
              </li>
              <li>
                <a
                  href="mailto:contato@auralex.com.br"
                  className="hover:text-[#F4F2EC] transition-colors"
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
