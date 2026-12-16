"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
  Gavel,
  GitBranch,
  Landmark,
  MessageSquareText,
  Scale,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Zap,
} from "lucide-react";

const VALUE_PILLARS = [
  {
    icon: Zap,
    title: "Produtividade em Menos de 30s",
    description:
      "Interface direta estilo chat de IA, sem curva de aprendizado técnica. Reduza drasticamente o tempo garimpando jurisprudência manualmente.",
    accent: "text-amber-400 bg-amber-500/15 border-amber-500/30",
  },
  {
    icon: Landmark,
    title: "Inteligência Jurimétrica Local",
    description:
      "Foco no padrão decisório de Juízes e Varas (com fallback para a Vara) para sugerir argumentos mais aderentes ao caso concreto.",
    accent: "text-indigo-400 bg-indigo-500/15 border-indigo-500/30",
  },
  {
    icon: ShieldCheck,
    title: "Auditabilidade \"Zero Caixa Preta\"",
    description:
      "Nenhum texto solto de chatbot: cada resposta apresenta o raciocínio estruturado (SIM / NÃO) ligado diretamente às leis, súmulas e precedentes.",
    accent: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Scale,
    title: "Cadastre o Caso Público",
    description:
      "Informe o título do processo sem sigilo judicial, área do direito e Vara de origem em poucos segundos.",
  },
  {
    step: "02",
    icon: MessageSquareText,
    title: "Consulte a IA por Fluxos",
    description:
      "Envie teses ou perguntas em linguagem natural. O sistema organiza automaticamente caminhos SIM e NÃO com fundamentação rastreável.",
  },
  {
    step: "03",
    icon: ThumbsUp,
    title: "Audite Fontes e Calibre",
    description:
      "Inspecione a trilha decisória completa, abra as referências oficiais e envie feedback contínuo para calibrar a precisão jurídica.",
  },
];

const PLANS = [
  {
    name: "Piloto / Freemium",
    price: "R$ 0",
    period: "/mês",
    subtitle: "Para advogados autônomos e programas piloto (OAB / ESA / UFS)",
    features: [
      "25 consultas jurimétricas/mês",
      "Fluxo de decisão auditável (SIM / NÃO)",
      "Links para legislação, súmulas e doutrina",
      "Canal contínuo de calibração por nó",
    ],
    highlighted: false,
  },
  {
    name: "Plano Individual",
    price: "~R$ 99",
    period: "/mês",
    subtitle: "Para advogados autônomos atuantes em processos públicos",
    badge: "Recomendado",
    features: [
      "250 consultas jurimétricas/mês",
      "Padrão decisório por Juízes e Varas",
      "Trilha decisória completa e histórico de teses",
      "Recarga sob demanda quando precisar",
    ],
    highlighted: true,
  },
  {
    name: "Plano Escritório",
    price: "~R$ 299",
    period: "/mês",
    subtitle: "Para pequenos/médios escritórios e departamentos jurídicos",
    features: [
      "1.000 consultas jurimétricas/mês",
      "Onboarding consultivo B2B para a equipe",
      "Calibração dedicada por área e tribunal",
      "Pacotes extras com tarifa reduzida",
    ],
    highlighted: false,
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f17]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-indigo-500/20 border border-amber-500/40 flex items-center justify-center">
              <Scale className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white">
                  Aura Lex
                </span>
                <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  LegalTech
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight hidden sm:block">
                Inteligência Jurimétrica &amp; Decisões Auditáveis
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#valor" className="hover:text-amber-300 transition-colors">
              Proposta de Valor
            </a>
            <a
              href="#como-funciona"
              className="hover:text-amber-300 transition-colors"
            >
              Como Funciona
            </a>
            <a href="#planos" className="hover:text-amber-300 transition-colors">
              Planos
            </a>
            <a href="#lgpd" className="hover:text-amber-300 transition-colors">
              LGPD &amp; Escopo
            </a>
          </nav>

          <Link
            href="/sistema"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all"
          >
            <span>Testar Solução</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-800/70">
          {/* Subtle LegalTech radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-r from-amber-500/12 via-indigo-500/12 to-emerald-500/10 blur-3xl"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Zero Caixa Preta • Processos Públicos sem Sigilo</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                Inteligência Jurimétrica com{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-300">
                  Decisões Auditáveis
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Feita para{" "}
                <strong className="text-white">
                  advogados autônomos e pequenos/médios escritórios
                </strong>
                . Transforme consultas em linguagem natural em análises lógicas{" "}
                <span className="text-emerald-400 font-semibold">SIM</span> /{" "}
                <span className="text-rose-400 font-semibold">NÃO</span> com
                rastreabilidade direta de leis, súmulas e precedentes da Vara.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/sistema"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 transition-all"
                >
                  <span>Testar Solução</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                <a
                  href="#planos"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-700 bg-slate-900/70 hover:border-slate-500 text-slate-200 font-semibold text-sm transition-colors"
                >
                  <span>Ver Planos</span>
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Acesso imediato via navegador
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Fontes oficiais em cada nó
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Conformidade LGPD
                </span>
              </div>
            </div>

            {/* Interactive-looking Decision Graph Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-200">
                      Prévia: Recurso Ordinário Trabalhista
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Auditável em Neo4j
                  </span>
                </div>

                {/* Root Node */}
                <div className="rounded-2xl border border-indigo-500/45 bg-slate-950/90 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Questão / Tese
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Raiz do Caso
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    Admissibilidade Recursal
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Verificação de tempestividade e preparo recursal na origem.
                  </p>
                </div>

                {/* SIM / NÃO Branches */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                        SIM
                      </span>
                    </div>
                    <div className="rounded-2xl border border-emerald-500/45 bg-slate-950/90 p-3 space-y-1.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300">
                        <Gavel className="w-3 h-3" />
                        Desfecho
                      </span>
                      <p className="text-xs font-bold text-white">
                        Preparo Efetuado • Conhecido
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-amber-300">
                        <BookOpen className="w-3 h-3" />
                        <span>Art. 895, CLT • Súmula 245, TST</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/40">
                        NÃO
                      </span>
                    </div>
                    <div className="rounded-2xl border border-rose-500/45 bg-slate-950/90 p-3 space-y-1.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/20 text-rose-300">
                        <Gavel className="w-3 h-3" />
                        Desfecho
                      </span>
                      <p className="text-xs font-bold text-white">
                        Recurso Deserto / Improcedente
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-amber-300">
                        <ExternalLink className="w-3 h-3" />
                        <span>Fonte oficial rastreável</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition */}
        <section
          id="valor"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10"
        >
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Proposta de Valor
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Por que o Aura Lex substitui o &ldquo;achismo&rdquo; de chatbots genéricos
            </h2>
            <p className="text-sm text-slate-400">
              Construído para advogados que precisam de velocidade no dia a dia,
              mas não abrem mão de fundamentação legal auditável.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VALUE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-slate-700 transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${pillar.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section
          id="como-funciona"
          className="border-y border-slate-800/70 bg-slate-950/60"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  Fluxo Guiado
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Da dúvida jurídica à análise auditável em 3 passos
                </h2>
              </div>
              <Link
                href="/sistema"
                className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300"
              >
                <span>Abrir plataforma agora</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-amber-400 tracking-widest">
                        PASSO {item.step}
                      </span>
                      <Icon className="w-4 h-4 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Plans */}
        <section
          id="planos"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10"
        >
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Modelo de Assinatura por Franquia
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Planos flexíveis para autônomos e escritórios
            </h2>
            <p className="text-sm text-slate-400">
              Comece gratuitamente no ambiente piloto e escale com pacotes extras
              de recarga sob demanda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-6 flex flex-col justify-between ${
                  plan.highlighted
                    ? "border-amber-500/60 bg-amber-500/5 ring-1 ring-amber-500/30"
                    : "border-slate-800 bg-slate-900/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-400">{plan.period}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {plan.subtitle}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-slate-200"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/sistema"
                  className={`mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    plan.highlighted
                      ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                      : "bg-slate-800 hover:bg-slate-700 text-white"
                  }`}
                >
                  <span>Testar Solução</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* LGPD & Public Scope CTA */}
        <section
          id="lgpd"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
        >
          <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-slate-900 to-indigo-500/10 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>Conformidade LGPD &amp; Escopo Processual Público</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Pronto para auditar sua primeira tese jurídica sem caixa preta?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                O Aura Lex atua exclusivamente sobre{" "}
                <strong className="text-white">
                  processos públicos sem sigilo judicial
                </strong>{" "}
                (Art. 189 do CPC). Acesse a plataforma e teste a análise
                jurídica auditável em tempo real.
              </p>
            </div>

            <Link
              href="/sistema"
              className="shrink-0 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 transition-all"
            >
              <span>Testar Solução</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Aura Lex • Inteligência Jurimétrica &amp; Decisões Auditáveis
          </span>
          <span>Processos Públicos • Sem Sigilo Judicial • LGPD</span>
        </div>
      </footer>
    </div>
  );
}
