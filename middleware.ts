import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { VIEW_AS_USER_COOKIE } from "@/lib/auth/adminViewAs";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";import { isMaintenanceExemptApi, isAdminMaintenanceLogin } from "@/lib/maintenance/exemptRoutes";
import { fetchMaintenanceEnabled } from "@/lib/maintenance/fetchMaintenanceEnabled";

function hasSupabaseAuthCookie(request: NextRequest) {
  return request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"));
}

function isCosplayManagerRoute(pathname: string) {
  return (
    pathname.startsWith("/gerenciador") ||
    new RegExp(`^/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay(/|$)`).test(pathname)
  );
}

function needsProtectedRouteCheck(pathname: string) {
  return pathname.startsWith("/admin") || pathname.startsWith("/user/") || isCosplayManagerRoute(pathname);
}

function maintenanceApiResponse() {
  return NextResponse.json({ error: "Platform under maintenance" }, { status: 503 });
}

function maintenancePageRedirect(request: NextRequest) {
  const maintenanceUrl = request.nextUrl.clone();
  maintenanceUrl.pathname = "/maintenance";
  maintenanceUrl.search = "";
  return NextResponse.redirect(maintenanceUrl);
}

function loginRedirect(request: NextRequest) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

type SessionContext = {
  user: { id: string } | null;
  realRole: string | null;
  role: string | null;
  status: string | null;
  linkedCosplayerSlug: string | null;
  response: NextResponse;
};

async function resolveSession(
  request: NextRequest,
  supabaseUrl: string,
  supabaseAnonKey: string
): Promise<SessionContext> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      user: null,
      realRole: null,
      role: null,
      status: null,
      linkedCosplayerSlug: null,
      response
    };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role,status,linked_cosplayer_slug")
    .eq("id", user.id)
    .maybeSingle();

  let realRole = (profile?.role as string | null | undefined) ?? null;

  if (realRole !== "admin") {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin) {
      realRole = "admin";
    }
  }

  let role = realRole;
  let status = (profile?.status as string | null | undefined) ?? null;
  let linkedCosplayerSlug = (profile?.linked_cosplayer_slug as string | null | undefined) ?? null;

  const viewAsUserId = request.cookies.get(VIEW_AS_USER_COOKIE)?.value?.trim();

  if (realRole === "admin" && viewAsUserId && viewAsUserId !== user.id) {
    const { data: targetProfile } = await supabase
      .from("users")
      .select("role,status,linked_cosplayer_slug")
      .eq("id", viewAsUserId)
      .maybeSingle();

    if (targetProfile && targetProfile.role !== "admin") {
      role = targetProfile.role as string;
      status = (targetProfile.status as string | null | undefined) ?? null;
      linkedCosplayerSlug = (targetProfile.linked_cosplayer_slug as string | null | undefined) ?? null;
    }
  }

  return {
    user,
    realRole,
    role,
    status,
    linkedCosplayerSlug,
    response
  };
}
function isAdminRole(role: string | null) {
  return role === "admin";
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isApiRoute = pathname.startsWith("/api/");
  const redirectTo = request.nextUrl.searchParams.get("redirectTo") ?? "";
  const adminLoginRoute = isAdminMaintenanceLogin(pathname, redirectTo);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let response = NextResponse.next({ request });
  let user: SessionContext["user"] = null;
  let realRole: string | null = null;
  let role: string | null = null;
  let status: string | null = null;
  let linkedCosplayerSlug: string | null = null;

  if (supabaseUrl && supabaseAnonKey) {
    const session = await resolveSession(request, supabaseUrl, supabaseAnonKey);
    user = session.user;
    realRole = session.realRole;
    role = session.role;
    status = session.status;
    linkedCosplayerSlug = session.linkedCosplayerSlug;
    response = session.response;
  }

  const maintenanceEnabled = await fetchMaintenanceEnabled();

  if (maintenanceEnabled && !isAdminRole(realRole)) {
    if (isApiRoute) {
      return isMaintenanceExemptApi(pathname) ? response : maintenanceApiResponse();
    }

    if (pathname === "/maintenance" || adminLoginRoute) {
      return response;
    }

    if (!pathname.startsWith("/admin")) {
      return maintenancePageRedirect(request);
    }
  }

  if (!maintenanceEnabled && pathname === "/maintenance") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  if (isApiRoute) {
    return response;
  }

  const isProtectedRoute = needsProtectedRouteCheck(pathname);

  if (!isProtectedRoute && !hasSupabaseAuthCookie(request)) {
    return response;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtectedRoute) {
      return loginRedirect(request);
    }

    return response;
  }

  const viewAsActive = Boolean(
    isAdminRole(realRole) && request.cookies.get(VIEW_AS_USER_COOKIE)?.value?.trim()
  );

  if (pathname.startsWith("/admin")) {
    if (!user) {
      return loginRedirect(request);
    }

    if (!isAdminRole(realRole)) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = "/";
      homeUrl.search = "";
      return NextResponse.redirect(homeUrl);
    }
  }

  if (pathname.startsWith("/user/")) {
    if (!user) {
      return loginRedirect(request);
    }

    const isAllowed = viewAsActive ? status === "active" : isAdminRole(realRole) || status === "active";

    if (!isAllowed) {
      return loginRedirect(request);
    }
  }

  if (isCosplayManagerRoute(pathname)) {
    if (!user) {
      return loginRedirect(request);
    }

    const canAccessCosplay = viewAsActive
      ? status === "active" && linkedCosplayerSlug?.trim().toLowerCase() === COSPLAY_OWNER_SLUG
      : isAdminRole(realRole) ||
        (status === "active" && linkedCosplayerSlug?.trim().toLowerCase() === COSPLAY_OWNER_SLUG);
    if (!canAccessCosplay) {
      const profileUrl = request.nextUrl.clone();
      profileUrl.pathname = `/cosplayer/${COSPLAY_OWNER_SLUG}`;
      profileUrl.search = "";
      return NextResponse.redirect(profileUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
