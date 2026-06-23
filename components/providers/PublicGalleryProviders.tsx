"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { AuthAwarePresenceHeartbeat } from "@/components/auth/AuthAwarePresenceHeartbeat";
import { SiteViewTracker } from "@/components/analytics/SiteViewTracker";
import { AuthProvider } from "@/contexts/AuthContext";
import { LightboxProvider } from "@/contexts/LightboxContext";
import { PhotoSelectionProvider } from "@/contexts/PhotoSelectionContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

const PublicGalleryOverlays = dynamic(
  () => import("@/components/gallery/PublicGalleryOverlays").then((mod) => mod.PublicGalleryOverlays),
  { ssr: false }
);

const AdminMobilePreview = dynamic(
  () => import("@/components/admin/AdminMobilePreview").then((mod) => mod.AdminMobilePreview),
  { ssr: false }
);

export function PublicGalleryProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PhotoSelectionProvider>
          <LightboxProvider>
            <SiteViewTracker />
            <AuthAwarePresenceHeartbeat />
            {children}
            <PublicGalleryOverlays />
            <AdminMobilePreview />
          </LightboxProvider>
        </PhotoSelectionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
