import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { one } from "./db";

export type Role = "player" | "organizer" | "admin";
export type User = {
  id: number; email: string; name: string; role: Role; city: string; bio: string; contact: string;
  who_can_invite: string; visibility: string; org_status: string | null; org_note: string; org_links: string; reject_reason: string;
  days: string; slots: string; clips: string; onboarded: boolean;
};

const COOKIE = "esphub_session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "esphub-dev-secret-please-change-in-production");

export async function createSession(uid: number, role: Role) {
  const token = await new SignJWT({ uid, role }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<{ uid: number; role: Role } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { uid: Number(payload.uid), role: payload.role as Role };
  } catch {
    return null;
  }
}

/** The logged-in user. Cached per request, so the layout and the page share one database lookup. */
export const currentUser = cache(async (): Promise<User | null> => {
  const s = await getSession();
  if (!s) return null;
  return one<User>(`SELECT * FROM users WHERE id = $1`, [s.uid]);
});

export function homeFor(u: Pick<User, "role" | "onboarded">) {
  if (u.role === "admin") return "/admin";
  if (u.role === "organizer") return "/org";
  return u.onboarded ? "/home" : "/setup";
}

/** Use at the top of any protected page. Redirects to login, or to the user's own area if the role doesn't match. */
export async function requireUser(roles?: Role[]): Promise<User> {
  const u = await currentUser();
  // A cookie that no longer works (expired, or the account is gone) means the session ran out.
  if (!u) redirect((await cookies()).has(COOKIE) ? "/login?expired=1" : "/login");
  if (roles && !roles.includes(u.role)) redirect(homeFor(u));
  if (u.role === "player" && !u.onboarded && roles?.includes("player")) redirect("/setup");
  return u;
}
