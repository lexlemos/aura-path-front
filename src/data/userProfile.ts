export interface AuraLexUserProfile {
  nome: string;
  cargo: string;
  email: string;
  oab: string;
  turmaPadrao: string;
  relatorPadraoKey: string;
}

export const PROFILE_STORAGE_KEY = "aura-lex:profile:v1";

export const DEFAULT_USER_PROFILE: AuraLexUserProfile = {
  nome: "",
  cargo: "",
  email: "",
  oab: "",
  turmaPadrao: "",
  relatorPadraoKey: "",
};

let cachedRaw: string | null | undefined;
let cachedProfile: AuraLexUserProfile = DEFAULT_USER_PROFILE;
const profileListeners = new Set<() => void>();

export function subscribeUserProfile(listener: () => void): () => void {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

export function getUserProfileSnapshot(): AuraLexUserProfile {
  if (typeof window === "undefined") return DEFAULT_USER_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedProfile;
    cachedRaw = raw;
    if (!raw) {
      cachedProfile = DEFAULT_USER_PROFILE;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as Partial<AuraLexUserProfile>;
    cachedProfile = {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
    };
    return cachedProfile;
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function getServerUserProfileSnapshot(): AuraLexUserProfile {
  return DEFAULT_USER_PROFILE;
}

export function saveUserProfile(next: AuraLexUserProfile): void {
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(PROFILE_STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedProfile = next;
    } catch {
      cachedProfile = next;
    }
  }
  profileListeners.forEach((listener) => listener());
}

export function getInitials(nome: string): string | null {
  const parts = nome
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0 && !/^(dr\.?|dra\.?)$/i.test(p));
  if (parts.length === 0) return null;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
