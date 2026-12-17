"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Lock, ShieldCheck, User } from "lucide-react";
import { AuraLexShell } from "@/src/components/AuraLexShell";
import {
  ALL_RELATORES_LABEL,
  ALL_TURMAS_LABEL,
  formatTitleCasePtBr,
} from "@/src/data/jurimetriaWorkspace";
import {
  getInitials,
  getServerUserProfileSnapshot,
  getUserProfileSnapshot,
  saveUserProfile,
  subscribeUserProfile,
  type AuraLexUserProfile,
} from "@/src/data/userProfile";
import { buscarRelatores, type Relator } from "@/src/services/api";

type ProfileTab = "dados" | "seguranca";

export function ProfileView() {
  const savedProfile = useSyncExternalStore(
    subscribeUserProfile,
    getUserProfileSnapshot,
    getServerUserProfileSnapshot
  );

  const [activeTab, setActiveTab] = useState<ProfileTab>("dados");
  const [draft, setDraft] = useState<AuraLexUserProfile | null>(null);
  const [relatores, setRelatores] = useState<Relator[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Estado da aba de Segurança (Alterar senha)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const form = draft ?? savedProfile;

  useEffect(() => {
    let cancelled = false;
    buscarRelatores()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setRelatores(list);
        }
      })
      .catch(() => {
        // Mantém opções padrão silenciosamente
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const turmas = useMemo(() => {
    const unique = Array.from(
      new Set(
        relatores
          .map((r) => r.turma?.trim())
          .filter((t): t is string => Boolean(t))
      )
    );
    return unique.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [relatores]);

  const filteredRelatores = useMemo(() => {
    const list = form.turmaPadrao
      ? relatores.filter((r) => r.turma === form.turmaPadrao)
      : relatores;
    return [...list].sort((a, b) => b.casos - a.casos);
  }, [relatores, form.turmaPadrao]);

  const isProfileDirty =
    draft !== null &&
    (draft.nome !== savedProfile.nome ||
      draft.cargo !== savedProfile.cargo ||
      draft.email !== savedProfile.email ||
      draft.oab !== savedProfile.oab ||
      draft.turmaPadrao !== savedProfile.turmaPadrao ||
      draft.relatorPadraoKey !== savedProfile.relatorPadraoKey);

  const isPasswordDirty = Boolean(
    currentPassword || newPassword || confirmPassword
  );

  const updateField = <K extends keyof AuraLexUserProfile>(
    key: K,
    value: AuraLexUserProfile[K]
  ) => {
    setDraft((prev) => ({
      ...(prev ?? savedProfile),
      [key]: value,
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: AuraLexUserProfile = {
      nome: form.nome.trim(),
      cargo: form.cargo.trim(),
      email: form.email.trim(),
      oab: form.oab.trim(),
      turmaPadrao: form.turmaPadrao,
      relatorPadraoKey: form.relatorPadraoKey,
    };
    saveUserProfile(cleaned);
    setDraft(null);
    showToast("Alterações salvas.");
  };

  const handleDiscardProfile = () => {
    setDraft(null);
    showToast("Alterações descartadas.");
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword.trim()) {
      setPasswordError("Informe sua senha atual.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação não coincide com a nova senha.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Senha atualizada com sucesso.");
  };

  const handleDiscardPassword = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
    showToast("Alterações descartadas.");
  };

  const initials = getInitials(form.nome);

  return (
    <AuraLexShell>
      <div className="aura-scrollbar flex-1 overflow-y-auto px-5 sm:px-8 py-8 sm:py-10">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Título da página */}
          <div className="space-y-1.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-[#F4F2EC]">
              Perfil e preferências
            </h1>
            <p className="text-sm text-[#9CA3AF]">
              Atualize seus dados, filtros padrão de consulta e senha de acesso.
            </p>
          </div>

          {/* Cabeçalho / Identidade */}
          <section
            aria-label="Identidade do usuário"
            className="rounded-lg bg-[#161C24] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5"
          >
            <div className="w-14 h-14 rounded-lg bg-[#0D1117] border border-white/[0.08] flex items-center justify-center shrink-0">
              {initials ? (
                <span className="font-mono text-lg font-semibold text-[#D99B26]">
                  {initials}
                </span>
              ) : (
                <User
                  className="w-5 h-5 text-[#9CA3AF]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold text-[#F4F2EC] truncate">
                  {form.nome.trim() || "Não informado"}
                </h2>
                {form.oab.trim() && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#0D1117] border border-white/[0.08] font-mono text-[11px] text-[#D99B26]">
                    {form.oab.trim()}
                  </span>
                )}
              </div>
              {form.cargo.trim() && (
                <p className="text-xs text-[#9CA3AF]">{form.cargo.trim()}</p>
              )}
              {form.email.trim() && (
                <p className="text-xs text-[#F4F2EC]/80">{form.email.trim()}</p>
              )}
              {!form.cargo.trim() && !form.email.trim() && (
                <p className="text-xs text-[#9CA3AF]">
                  Preencha seus dados abaixo para completar seu perfil.
                </p>
              )}
            </div>
          </section>

          {/* Abas com alto contraste */}
          <div className="space-y-6">
            <div
              role="tablist"
              aria-label="Seções do perfil"
              className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-[#161C24]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "dados"}
                onClick={() => setActiveTab("dados")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "dados"
                    ? "bg-[#0D1117] text-[#F4F2EC]"
                    : "text-[#9CA3AF] hover:text-[#F4F2EC]"
                }`}
              >
                <User
                  className={`w-3.5 h-3.5 ${
                    activeTab === "dados" ? "text-[#D99B26]" : "text-[#9CA3AF]"
                  }`}
                  strokeWidth={1.5}
                />
                <span>Dados e preferências</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "seguranca"}
                onClick={() => setActiveTab("seguranca")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "seguranca"
                    ? "bg-[#0D1117] text-[#F4F2EC]"
                    : "text-[#9CA3AF] hover:text-[#F4F2EC]"
                }`}
              >
                <Lock
                  className={`w-3.5 h-3.5 ${
                    activeTab === "seguranca"
                      ? "text-[#D99B26]"
                      : "text-[#9CA3AF]"
                  }`}
                  strokeWidth={1.5}
                />
                <span>Segurança</span>
              </button>
            </div>

            {activeTab === "dados" ? (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-lg bg-[#161C24] p-6 space-y-7"
              >
                {/* Dados básicos */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F2EC]">
                      Dados básicos
                    </h3>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      Informações usadas na sua identificação dentro do Aura Lex.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-nome"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        Nome completo
                      </label>
                      <input
                        id="profile-nome"
                        type="text"
                        value={form.nome}
                        onChange={(e) => updateField("nome", e.target.value)}
                        placeholder="Seu nome completo"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-cargo"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        Cargo / Função
                      </label>
                      <input
                        id="profile-cargo"
                        type="text"
                        value={form.cargo}
                        onChange={(e) => updateField("cargo", e.target.value)}
                        placeholder="Ex.: Advogado(a), Assessor(a)"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-email"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        E-mail
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="seu.email@exemplo.com"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-oab"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        Órgão / OAB{" "}
                        <span className="text-[#9CA3AF] font-normal">
                          (opcional)
                        </span>
                      </label>
                      <input
                        id="profile-oab"
                        type="text"
                        value={form.oab}
                        onChange={(e) => updateField("oab", e.target.value)}
                        placeholder="Ex.: OAB/SE 12.345"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] font-mono text-sm text-[#F4F2EC] placeholder:font-ui placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Preferências padrão de consulta */}
                <div className="space-y-4 pt-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F2EC]">
                      Preferências padrão de consulta
                    </h3>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      Pré-seleciona automaticamente a turma e o relator ao abrir
                      uma nova consulta jurimétrica.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-turma"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        Turma Recursal padrão
                      </label>
                      <div className="relative">
                        <select
                          id="profile-turma"
                          value={form.turmaPadrao}
                          onChange={(e) => {
                            const nextTurma = e.target.value;
                            setDraft((prev) => {
                              const base = prev ?? savedProfile;
                              const shouldClearRelator =
                                nextTurma &&
                                base.relatorPadraoKey &&
                                !base.relatorPadraoKey.endsWith(
                                  `|||${nextTurma}`
                                );
                              return {
                                ...base,
                                turmaPadrao: nextTurma,
                                relatorPadraoKey: shouldClearRelator
                                  ? ""
                                  : base.relatorPadraoKey,
                              };
                            });
                          }}
                          className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] focus:outline-none focus:border-[#D99B26]/70 transition-colors cursor-pointer"
                        >
                          <option value="" className="bg-[#161C24]">
                            {ALL_TURMAS_LABEL}
                          </option>
                          {turmas.map((turma) => (
                            <option
                              key={turma}
                              value={turma}
                              className="bg-[#161C24]"
                            >
                              {formatTitleCasePtBr(turma)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#9CA3AF] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                          strokeWidth={1.5}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-relator"
                        className="block text-xs font-medium text-[#F4F2EC]/90"
                      >
                        Relator padrão
                      </label>
                      <div className="relative">
                        <select
                          id="profile-relator"
                          value={form.relatorPadraoKey}
                          onChange={(e) =>
                            updateField("relatorPadraoKey", e.target.value)
                          }
                          className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] focus:outline-none focus:border-[#D99B26]/70 transition-colors cursor-pointer"
                        >
                          <option value="" className="bg-[#161C24]">
                            {ALL_RELATORES_LABEL}
                          </option>
                          {filteredRelatores.map((r) => (
                            <option
                              key={`${r.relator}|||${r.turma}`}
                              value={`${r.relator}|||${r.turma}`}
                              className="bg-[#161C24]"
                            >
                              {formatTitleCasePtBr(r.relator)} ({r.casos}{" "}
                              {r.casos === 1 ? "caso" : "casos"})
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#9CA3AF] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                          strokeWidth={1.5}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ações do formulário */}
                <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleDiscardProfile}
                    disabled={!isProfileDirty}
                    className="px-4 py-2 rounded-md border border-white/[0.12] text-xs font-medium text-[#F4F2EC] hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Descartar
                  </button>
                  <button
                    type="submit"
                    disabled={!isProfileDirty}
                    className="px-5 py-2 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] text-xs font-semibold disabled:opacity-45 disabled:hover:bg-[#D99B26] disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Salvar alterações
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleSavePassword}
                className="rounded-lg bg-[#161C24] p-6 space-y-6"
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="w-5 h-5 text-[#D99B26] shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F2EC]">
                      Alterar senha
                    </h3>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      Use uma senha com pelo menos 8 caracteres para proteger o
                      acesso ao seu histórico de consultas.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="password-current"
                      className="block text-xs font-medium text-[#F4F2EC]/90"
                    >
                      Senha atual
                    </label>
                    <input
                      id="password-current"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value);
                        setPasswordError(null);
                      }}
                      autoComplete="current-password"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="password-new"
                      className="block text-xs font-medium text-[#F4F2EC]/90"
                    >
                      Nova senha
                    </label>
                    <input
                      id="password-new"
                      type="password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setPasswordError(null);
                      }}
                      autoComplete="new-password"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="password-confirm"
                      className="block text-xs font-medium text-[#F4F2EC]/90"
                    >
                      Confirmar nova senha
                    </label>
                    <input
                      id="password-confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordError(null);
                      }}
                      autoComplete="new-password"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#0D1117] border border-white/[0.08] text-sm text-[#F4F2EC] focus:outline-none focus:border-[#D99B26]/70 transition-colors"
                    />
                  </div>

                  {passwordError && (
                    <p
                      role="alert"
                      className="text-xs text-[#D99B26] font-medium"
                    >
                      {passwordError}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleDiscardPassword}
                    disabled={!isPasswordDirty}
                    className="px-4 py-2 rounded-md border border-white/[0.12] text-xs font-medium text-[#F4F2EC] hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Descartar
                  </button>
                  <button
                    type="submit"
                    disabled={!isPasswordDirty}
                    className="px-5 py-2 rounded-md bg-[#D99B26] hover:bg-[#c78c1e] text-[#0D1117] text-xs font-semibold disabled:opacity-45 disabled:hover:bg-[#D99B26] disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Salvar alterações
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#161C24] px-4 py-2.5 text-xs text-[#F4F2EC]"
        >
          <Check
            className="w-3.5 h-3.5 text-[#D99B26] shrink-0"
            strokeWidth={1.5}
          />
          <span>{toast}</span>
        </div>
      )}
    </AuraLexShell>
  );
}
