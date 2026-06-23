"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { usePathname } from "next/navigation";
import type { Profile } from "@/lib/types";
import type { UserAvatarImage } from "@/lib/users/avatar";

type ViewAsState = {
  target: Profile;
  avatar: UserAvatarImage | null;
} | null;

type AuthMeResponse = {
  profile: Profile | null;
  realProfile: Profile | null;
  viewAs: ViewAsState;
};

type AuthContextValue = {
  profile: Profile | null;
  realProfile: Profile | null;
  viewAs: ViewAsState;
  isLoading: boolean;
  isAdmin: boolean;
  isViewingAsUser: boolean;
  isActive: boolean;
  isLoggedIn: boolean;
  refresh: () => void;
  applyAuthState: (state: AuthMeResponse) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchAuthState(): Promise<AuthMeResponse> {
  const response = await fetch("/api/auth/me", {
    credentials: "same-origin",
    cache: "no-store"
  });

  if (!response.ok) {
    return { profile: null, realProfile: null, viewAs: null };
  }

  const data = (await response.json()) as AuthMeResponse;
  return {
    profile: data.profile ?? null,
    realProfile: data.realProfile ?? null,
    viewAs: data.viewAs ?? null
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [realProfile, setRealProfile] = useState<Profile | null>(null);
  const [viewAs, setViewAs] = useState<ViewAsState>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshToken, setRefreshToken] = useState(0);
  const isInitialLoad = useRef(true);
  const pathname = usePathname();

  const applyAuthState = useCallback((state: AuthMeResponse) => {
    setProfile(state.profile);
    setRealProfile(state.realProfile);
    setViewAs(state.viewAs);
    setIsLoading(false);
    isInitialLoad.current = false;
  }, []);

  const refresh = useCallback(() => {
    setRefreshToken((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    if (isInitialLoad.current) {
      setIsLoading(true);
    }

    void fetchAuthState()
      .then((state) => {
        if (active) {
          applyAuthState(state);
        }
      })
      .catch(() => {
        if (active) {
          setProfile(null);
          setRealProfile(null);
          setViewAs(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
          isInitialLoad.current = false;
        }
      });

    return () => {
      active = false;
    };
    // `pathname` revalida a sessão após navegações soft (ex.: redirect pós-login),
    // já que o AuthProvider vive no layout raiz e não remonta nessas transições.
  }, [refreshToken, applyAuthState, pathname]);

  const value = useMemo<AuthContextValue>(() => {
    const adminProfile = realProfile ?? profile;
    const isViewingAsUser = Boolean(viewAs);

    return {
      profile,
      realProfile,
      viewAs,
      isLoading,
      isAdmin: adminProfile?.role === "admin",
      isViewingAsUser,
      isActive: profile?.role === "admin" || profile?.status === "active",
      isLoggedIn: Boolean(adminProfile),
      refresh,
      applyAuthState
    };
  }, [profile, realProfile, viewAs, isLoading, refresh, applyAuthState]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider.");
  }

  return context;
}
