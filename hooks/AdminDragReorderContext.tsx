"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "nikari-admin-drag-reorder";

type AdminDragReorderContextValue = {
  dragReorderEnabled: boolean;
  setDragReorderEnabled: (enabled: boolean) => void;
  toggleDragReorder: () => void;
  /** Follows the user toggle on every viewport. */
  effectiveDragEnabled: boolean;
};

const AdminDragReorderContext = createContext<AdminDragReorderContextValue | null>(null);

function readStoredPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeStoredPreference(enabled: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // ignore storage failures
  }
}

export function AdminDragReorderProvider({ children }: { children: ReactNode }) {
  const [dragReorderEnabled, setDragReorderEnabledState] = useState(false);

  useEffect(() => {
    setDragReorderEnabledState(readStoredPreference());
  }, []);

  const setDragReorderEnabled = useCallback((enabled: boolean) => {
    setDragReorderEnabledState(enabled);
    writeStoredPreference(enabled);
  }, []);

  const toggleDragReorder = useCallback(() => {
    setDragReorderEnabledState((current) => {
      const next = !current;
      writeStoredPreference(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      dragReorderEnabled,
      setDragReorderEnabled,
      toggleDragReorder,
      effectiveDragEnabled: dragReorderEnabled
    }),
    [dragReorderEnabled, setDragReorderEnabled, toggleDragReorder]
  );

  return <AdminDragReorderContext.Provider value={value}>{children}</AdminDragReorderContext.Provider>;
}

export function useAdminDragReorder() {
  const context = useContext(AdminDragReorderContext);

  if (!context) {
    throw new Error("useAdminDragReorder must be used within AdminDragReorderProvider");
  }

  return context;
}
