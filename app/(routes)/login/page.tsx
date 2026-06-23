import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { LoginPageHeading } from "@/components/auth/LoginPageHeading";
import { LoginPageShell } from "@/components/auth/LoginPageShell";
import { getCurrentProfile, getRealProfile } from "@/services/authService";
import { getMaintenanceEnabled } from "@/services/siteSettingsService";

type LoginPageProps = {
  searchParams: Promise<{ redirectTo?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = params.redirectTo ?? "/";
  const maintenanceEnabled = await getMaintenanceEnabled();
  const [realProfile, profile] = await Promise.all([getRealProfile(), getCurrentProfile()]);

  if (realProfile?.role === "admin") {
    redirect(redirectTo.startsWith("/admin") ? redirectTo : "/admin");
  }

  if (profile?.status === "active" && profile.role !== "admin" && !redirectTo.startsWith("/admin")) {
    redirect(redirectTo === "/" ? `/user/${profile.id}` : redirectTo);
  }

  if (maintenanceEnabled && !redirectTo.startsWith("/admin")) {
    redirect("/maintenance");
  }

  return (
    <LoginPageShell
      maintenanceEnabled={maintenanceEnabled}
      heading={
        <Suspense>
          <LoginPageHeading />
        </Suspense>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </LoginPageShell>
  );
}
