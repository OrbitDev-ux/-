import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";

/**
 * 미들웨어 체크 순서 (우선순위 높은 것부터):
 *  1. ALWAYS_ALLOWED  → 정적 자산·/admin·/auth 즉시 통과
 *  2. Emergency Shutdown → /emergency
 *  3. Maintenance (수동 + 예약) → /maintenance
 *  4. 인증 가드  → 비인증 사용자 /login
 *  5. Whitelist  → /blocked?reason=whitelist
 *  6. Region Access → /blocked?reason=region (Vercel Edge header 기반)
 */

const ALWAYS_ALLOWED_PREFIXES = ["/admin", "/auth", "/_next", "/favicon.ico"];
const BYPASS_PATHS = ["/login", "/signup", "/maintenance", "/emergency", "/blocked"];

type SupabaseClient = ReturnType<typeof createServerClient<Database>>;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 관리자 패널·인증 콜백·정적 자산은 시스템 체크 없이 통과
  if (ALWAYS_ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))) {
    return buildNextResponse(request);
  }

  const { response, supabase } = buildSupabaseClient(request);

  const { data: { user } } = await supabase.auth.getUser();

  // system_settings는 select 정책이 public이므로 anon 키로 읽을 수 있음
  const { data: settings } = await supabase
    .from("system_settings")
    .select("*")
    .eq("id", true)
    .single();

  // ── 1. Emergency Shutdown ───────────────────────────────────
  if (settings?.emergency_shutdown_enabled) {
    if (pathname === "/emergency") return response;
    const isAdmin = user ? await checkAdmin(user.id) : false;
    if (!isAdmin) return redirectTo(request, "/emergency");
  }

  // ── 2. Maintenance Mode + Scheduled Maintenance ─────────────
  if (await checkMaintenance(settings, supabase)) {
    if (pathname === "/maintenance") return response;
    const isAdmin = user ? await checkAdmin(user.id) : false;
    if (!isAdmin) return redirectTo(request, "/maintenance");
  }

  // ── 3. 인증 가드 ─────────────────────────────────────────────
  const isPublic = BYPASS_PATHS.some((p) => pathname.startsWith(p)) || pathname === "/";
  if (!user && !isPublic) return redirectTo(request, "/login");
  if (user && (pathname === "/login" || pathname === "/signup")) {
    return redirectTo(request, "/dashboard");
  }

  // ── 4. Whitelist ─────────────────────────────────────────────
  if (user && settings?.whitelist_enabled) {
    const isAdmin = await checkAdmin(user.id);
    if (!isAdmin) {
      const ok = await checkWhitelist(user.email ?? "");
      if (!ok) return redirectTo(request, "/blocked?reason=whitelist");
    }
  }

  // ── 5. Region Access ──────────────────────────────────────────
  if (
    user &&
    settings &&
    settings.region_access_mode !== "disabled" &&
    settings.region_list.length > 0
  ) {
    // Vercel Edge가 제공하는 헤더 (로컬 개발: null → 체크 skip)
    const country = request.headers.get("x-vercel-ip-country");
    if (country) {
      const isAdmin = await checkAdmin(user.id);
      if (!isAdmin && !checkRegion(country, settings.region_access_mode, settings.region_list)) {
        return redirectTo(request, "/blocked?reason=region");
      }
    }
  }

  return response;
}

// ── 헬퍼 ──────────────────────────────────────────────────────

function redirectTo(req: NextRequest, path: string) {
  const url = req.nextUrl.clone();
  url.pathname = path;
  return NextResponse.redirect(url);
}

function buildNextResponse(request: NextRequest) {
  const { response } = buildSupabaseClient(request);
  return response;
}

function buildSupabaseClient(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  return { response, supabase };
}

function serviceRoleClient() {
  return createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

async function checkAdmin(userId: string): Promise<boolean> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return false;
  const { data } = await serviceRoleClient()
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  return !!data;
}

async function checkWhitelist(email: string): Promise<boolean> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return false;
  const { data } = await serviceRoleClient()
    .from("whitelist_entries")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  return !!data;
}

async function checkMaintenance(
  settings: Database["public"]["Tables"]["system_settings"]["Row"] | null,
  supabase: SupabaseClient,
): Promise<boolean> {
  if (settings?.maintenance_enabled) return true;

  const now = new Date().toISOString();
  const { data } = await supabase
    .from("maintenance_schedules")
    .select("id")
    .eq("status", "pending")
    .lte("start_at", now)
    .gte("end_at", now)
    .maybeSingle();
  return !!data;
}

function checkRegion(country: string, mode: string, list: string[]): boolean {
  const c = country.toUpperCase();
  return mode === "allowlist" ? list.includes(c) : !list.includes(c);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
