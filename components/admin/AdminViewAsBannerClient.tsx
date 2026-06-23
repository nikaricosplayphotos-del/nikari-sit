"use client";

import { AdminViewAsBanner } from "@/components/admin/AdminViewAsBanner";
import { useAuth } from "@/hooks/useAuth";

export function AdminViewAsBannerClient() {
  const { viewAs } = useAuth();

  if (!viewAs) {
    return null;
  }

  return (
    <>
      <div className="h-[4.5rem] shrink-0" aria-hidden />
      <AdminViewAsBanner
        target={{
          ...viewAs.target,
          avatar: viewAs.avatar
        }}
      />
    </>
  );
}
