"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  PanelLeft,
  Plus,
  Scale,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { LgpdModal } from "@/src/components/LgpdModal";
import { PlansModal } from "@/src/components/PlansModal";
import {
  formatContextSummary,
  getServerSessionsSnapshot,
  getSessionsSnapshot,
  subscribeSessions,
  updateSavedSessions,
  type ConsultationSession,
} from "@/src/data/jurimetriaWorkspace";
import {
  getInitials,
  getServerUserProfileSnapshot,
  getUserProfileSnapshot,
  subscribeUserProfile,
} from "@/src/data/userProfile";
import { verificarSaude } from "@/src/services/api";
import { PLAN_LIMITS, useAuraLexStore } from "@/src/store/store";

export interface HealthState {
  status: "initializing" | "connected";
  decisoes?: number;
  relatores?: number;
  modelo?: string;
}

interface AuraLexShellProps {
  children: React.ReactNode;
  /** ID da sessão ativa (usado para destacar no histórico quando estiver em /sistema) */
  activeSessionId?: string | null;
  /** Callback ao selecionar uma sessão no histórico (se omitido, navega para /sistema?sessao=id) */
  onSelectSession?: (session: ConsultationSession) => void;
  /** Callback ao remover uma sessão do histórico */
  onDeleteSession?: (id: string) => void;
  /** Ação customizada do botão "Nova consulta" no rodapé da sidebar (se omitido, navega para /sistema) */
  onNewConsultation?: () => void;
  /** Permite o workspace atualizar o estado de saúde após uma resposta bem-sucedida */
  externalHealth?: HealthState;
}

export function AuraLexShell({
  children,
  activeSessionId = null,
  onSelectSession,
  onDeleteSession,
  onNewConsultation,
  externalHealth,
}: AuraLexShellProps) {
  const router = useRouter();
  const planId = useAuraLexStore((s) => s.planId);
  const sessionQueries = useAuraLexStore((s) => s.sessionQueries);
  const extraCredits = useAuraLexStore((s) => s.extraCredits);
  const hydrateLocalState = useAuraLexStore((s) => s.hydrateLocalState);

  const profile = useSyncExternalStore(
    subscribeUserProfile,
    getUserProfileSnapshot,
    getServerUserProfileSnapshot
  );

  const sessions = useSyncExternalStore(
    subscribeSessions,
    getSessionsSnapshot,
    getServerSessionsSnapshot
  );

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [lgpdOpen, setLgpdOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [internalHealth, setInternalHealth] = useState<HealthState>({
    status: "initializing",
  });

  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    hydrateLocalState();
  }, [hydrateLocalState]);

  useEffect(() => {
    if (externalHealth) return;
    let cancelled = false;
    verificarSaude()
      .then((res) => {
        if (cancelled) return;
        if (res && res.ok) {
          setInternalHealth({
            status: "connected",
            decisoes:
              typeof res.decisoes === "number" ? res.decisoes : undefined,
            relatores:
              typeof res.relatores === "number" ? res.relatores : undefined,
            modelo: typeof res.modelo === "string" ? res.modelo : undefined,
          });
        } else {
          setInternalHealth({ status: "initializing" });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInternalHealth({ status: "initializing" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [externalHealth]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [profileMenuOpen]);

  const health = externalHealth ?? internalHealth;

  const statusText = useMemo(() => {
    if (health.status !== "connected") return "Base em inicialização";
    const parts = ["Base conectada"];
    if (typeof health.decisoes === "number") {
      parts.push(`${health.decisoes.toLocaleString("pt-BR")} decisões`);
    }
    if (typeof health.relatores === "number") {
      parts.push(`${health.relatores.toLocaleString("pt-BR")} relatores`);
    }
    return parts.join(" • ");
  }, [health]);

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        formatContextSummary(s.context).toLowerCase().includes(q)
    );
  }, [sessions, historyQuery]);

  const totalQuota = PLAN_LIMITS[planId] + extraCredits;
  const remainingQueries = Math.max(0, totalQuota - sessionQueries);
  const initials = getInitials(profile.nome);
  const displayName = profile.nome.trim();
  const displayEmail = profile.email.trim();

  const handleSidebarToggle = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const handleSessionClick = (session: ConsultationSession) => {
    setMobileSidebarOpen(false);
    if (onSelectSession) {
      onSelectSession(session);
    } else {
      router.push(`/sistema?sessao=${encodeURIComponent(session.id)}`);
    }
  };

  const handleSessionDelete = (id: string) => {
    if (onDeleteSession) {
      onDeleteSession(id);
    } else {
      updateSavedSessions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0A0E14] text-[#F4F2EC]">
      {/* Topo da Sidebar: busca no histórico */}
      <div className="px-3.5 pt-4 pb-2">
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
            placeholder="Buscar no histórico..."
            aria-label="Buscar no histórico"
            className="w-full pl-8 pr-3 py-2 rounded-md bg-[#12171E] border border-white/[0.06] text-xs text-[#F4F2EC] placeholder:text-[#9CA3AF]/70 focus:outline-none focus:border-[#D99B26]/60 transition-colors"
          />
        </div>
      </div>

      {/* Lista de Histórico */}
      <div className="aura-scrollbar flex-1 overflow-y-auto px-3 py-3">
        <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]/80">
          HISTÓRICO
        </p>

        {filteredSessions.length === 0 ? (
          <p className="px-2 py-3 text-xs text-[#9CA3AF]/75 leading-relaxed">
            Suas consultas aparecerão aqui.
          </p>
        ) : (
          <ul className="space-y-1">
            {filteredSessions.map((session) => {
              const isActive =
                activeSessionId !== null && session.id === activeSessionId;
              return (
                <li key={session.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => handleSessionClick(session)}
                    className={`w-full text-left px-2.5 py-2 pr-7 rounded-md transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#161C24] text-[#F4F2EC]"
                        : "text-[#F4F2EC]/80 hover:bg-white/[0.04] hover:text-[#F4F2EC]"
                    }`}
                  >
                    <p className="text-xs font-medium truncate">
                      {session.title}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
                      {formatContextSummary(session.context)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSessionDelete(session.id)}
                    aria-label={`Remover consulta ${session.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-1.5 top-2 p-1 rounded text-[#9CA3AF] hover:text-[#F4F2EC] transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Rodapé fixo da Sidebar: Nova consulta + status + LGPD */}
      <div className="p-3.5 space-y-3.5 bg-[#0A0E14]">
        {onNewConsultation ? (
          <button
            type="button"
            onClick={() => {
              onNewConsultation();
              setMobileSidebarOpen(false);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Nova consulta</span>
          </button>
        ) : (
          <Link
            href="/sistema"
            onClick={() => setMobileSidebarOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Nova consulta</span>
          </Link>
        )}

        <div className="space-y-2 pt-1">
          <div
            className="flex items-start gap-2 text-[11px] text-[#F4F2EC]/90 leading-snug"
            title={health.modelo ? `Modelo: ${health.modelo}` : undefined}
          >
            <span
              className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${
                health.status === "connected" ? "bg-emerald-500" : "bg-[#D99B26]"
              }`}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </div>

          <p className="text-[11px] text-[#9CA3AF]/85 leading-relaxed">
            Apenas processos públicos sem sigilo judicial (art. 189 do CPC).{" "}
            <button
              type="button"
              onClick={() => {
                setLgpdOpen(true);
                setMobileSidebarOpen(false);
              }}
              className="text-[#F4F2EC]/90 hover:text-[#D99B26] underline underline-offset-2 transition-colors cursor-pointer"
            >
              Termos e LGPD
            </button>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#0D1117] text-[#F4F2EC] font-ui selection:bg-[#D99B26]/25 selection:text-[#F4F2EC]">
      {/* Header Superior Unificado (56px, clean estilo Gemini) */}
      <header className="h-14 shrink-0 bg-[#0D1117] px-4 sm:px-5 flex items-center justify-between gap-4 z-30">
        {/* Esquerda */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSidebarToggle}
            aria-label="Alternar barra lateral"
            className="p-2 rounded-md text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>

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
        </div>

        {/* Direita */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#9CA3AF] tabular-nums">
            <span className="font-mono text-[#F4F2EC]">
              {remainingQueries}
            </span>
            <span>consultas disponíveis</span>
          </div>

          <button
            type="button"
            onClick={() => setPlansOpen(true)}
            className="px-3 py-1.5 rounded-md border border-white/[0.1] bg-[#161C24]/70 text-xs font-medium text-[#F4F2EC] hover:border-white/25 hover:bg-[#161C24] transition-colors cursor-pointer"
          >
            Planos
          </button>

          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-white/[0.08] bg-[#161C24] text-xs font-medium text-[#F4F2EC] hover:border-white/20 transition-colors cursor-pointer"
            >
              {initials ? (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#0D1117] text-[10px] font-semibold text-[#D99B26] font-mono">
                  {initials}
                </span>
              ) : (
                <User
                  className="w-3.5 h-3.5 text-[#9CA3AF]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline max-w-[120px] truncate">
                {displayName || "Perfil"}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#9CA3AF]"
                strokeWidth={1.5}
              />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-white/[0.08] bg-[#161C24] py-1.5 z-40">
                {(displayName || displayEmail) && (
                  <div className="px-3 py-2 border-b border-white/[0.06]">
                    {displayName && (
                      <p className="text-xs font-medium text-[#F4F2EC] truncate">
                        {displayName}
                      </p>
                    )}
                    {displayEmail && (
                      <p className="text-[11px] text-[#9CA3AF] truncate">
                        {displayEmail}
                      </p>
                    )}
                  </div>
                )}
                <div className="px-3 py-1.5 border-b border-white/[0.06] sm:hidden">
                  <p className="text-[11px] text-[#9CA3AF] tabular-nums">
                    <span className="font-mono text-[#F4F2EC]">
                      {remainingQueries}
                    </span>{" "}
                    consultas disponíveis
                  </p>
                </div>
                <Link
                  href="/sistema"
                  onClick={() => setProfileMenuOpen(false)}
                  className="block px-3 py-2 text-xs text-[#F4F2EC]/90 hover:bg-white/[0.04] transition-colors"
                >
                  Consultas jurimétricas
                </Link>
                <Link
                  href="/perfil"
                  onClick={() => setProfileMenuOpen(false)}
                  className="block px-3 py-2 text-xs text-[#F4F2EC]/90 hover:bg-white/[0.04] transition-colors"
                >
                  Meu perfil
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setLgpdOpen(true);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#F4F2EC]/90 hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  Termos e LGPD
                </button>
                <Link
                  href="/"
                  onClick={() => setProfileMenuOpen(false)}
                  className="block px-3 py-2 text-xs text-[#9CA3AF] hover:text-[#F4F2EC] hover:bg-white/[0.04] transition-colors"
                >
                  Página inicial
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Corpo em 2 Colunas */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Sidebar Desktop (260px) */}
        {sidebarOpen && (
          <aside
            aria-label="Histórico de consultas"
            className="hidden lg:block w-[260px] shrink-0 h-full"
          >
            {renderSidebarContent()}
          </aside>
        )}

        {/* Sidebar Mobile Drawer */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-black/65"
              onClick={() => setMobileSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside
              aria-label="Histórico de consultas"
              className="relative z-10 w-[260px] max-w-[82vw] h-full flex flex-col"
            >
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Fechar barra lateral"
                className="absolute right-2.5 top-2.5 p-1 rounded-md text-[#9CA3AF] hover:text-[#F4F2EC] z-20"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        {/* Conteúdo Principal */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0D1117]">
          {children}
        </main>
      </div>

      {/* Modals compartilhados */}
      <PlansModal open={plansOpen} onClose={() => setPlansOpen(false)} />
      <LgpdModal open={lgpdOpen} onClose={() => setLgpdOpen(false)} />
    </div>
  );
}
