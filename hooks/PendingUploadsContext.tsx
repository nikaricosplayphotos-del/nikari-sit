"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type PendingUploadPhoto = {
  id: string;
  photoId?: string;
  eventId?: string;
  name: string;
  previewUrl: string;
  progress: number;
  albumName?: string;
};

type PendingUploadsContextValue = {
  pendingPhotos: PendingUploadPhoto[];
  registerPending: (photo: PendingUploadPhoto) => void;
  updatePending: (id: string, patch: Partial<PendingUploadPhoto>) => void;
  removePending: (id: string) => void;
  getPendingForAlbum: (eventId: string) => PendingUploadPhoto[];
};

const PendingUploadsContext = createContext<PendingUploadsContextValue | null>(null);

export function PendingUploadsProvider({ children }: { children: ReactNode }) {
  const [pendingPhotos, setPendingPhotos] = useState<PendingUploadPhoto[]>([]);

  const registerPending = useCallback((photo: PendingUploadPhoto) => {
    setPendingPhotos((current) => {
      const withoutDuplicate = current.filter((item) => item.id !== photo.id);
      return [photo, ...withoutDuplicate];
    });
  }, []);

  const updatePending = useCallback((id: string, patch: Partial<PendingUploadPhoto>) => {
    setPendingPhotos((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const removePending = useCallback((id: string) => {
    setPendingPhotos((current) => current.filter((item) => item.id !== id));
  }, []);

  const getPendingForAlbum = useCallback(
    (eventId: string) => pendingPhotos.filter((item) => item.eventId === eventId),
    [pendingPhotos]
  );

  const value = useMemo(
    () => ({
      pendingPhotos,
      registerPending,
      updatePending,
      removePending,
      getPendingForAlbum
    }),
    [pendingPhotos, registerPending, updatePending, removePending, getPendingForAlbum]
  );

  return <PendingUploadsContext.Provider value={value}>{children}</PendingUploadsContext.Provider>;
}

export function usePendingUploads() {
  const context = useContext(PendingUploadsContext);

  if (!context) {
    throw new Error("usePendingUploads must be used within PendingUploadsProvider.");
  }

  return context;
}
