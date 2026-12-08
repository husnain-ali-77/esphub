"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q, one, resetDemoData } from "@/lib/db";
import { createSession, currentUser, destroySession, homeFor, requireUser, type Role } from "@/lib/auth";
import { gameInfo, rankValue, GAME_NAMES } from "@/lib/games";
import { eligibility, getEvent, getTeam, notify, teamMembers } from "@/lib/data";
import { fmtDateTime, fromLocalInput } from "@/lib/format";

export type FormState = { error?: string; errors?: Record<string, string>; ok?: boolean } | undefined;
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const withToast = (path: string, msg: string, undo?: string) =>
  `${path}${path.includes("?") ? "&" : "?"}toast=${encodeURIComponent(msg)}${undo ? `&undo=${encodeURIComponent(undo)}` : ""}`;

/* ---------- Auth ---------- */

export async function signup(_: FormState, f: FormData): Promise<FormState> {
  const name = s(f, "name"), email = s(f, "email").toLowerCase(), password = s(f, "password"), role = s(f, "role") as Role;
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Enter a display name";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "Use at least 8 characters";
  if (role !== "player" && role !== "organizer") errors.role = "Choose Player or Organizer";
  if (Object.keys(errors).length) return { errors };
  if (await one(`SELECT id FROM users WHERE email = $1`, [email])) return { errors: { email: "This email is already registered. Log in instead." } };
  const hash = await bcrypt.hash(password, 10);
  const u = await one<{ id: number }>(
    `INSERT INTO users (name, email, password_hash, role, org_status, org_note, org_links, city) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [name, email, hash, role, role === "organizer" ? "pending" : null, s(f, "org_note"), s(f, "org_links"), s(f, "city")]);
  await createSession(u!.id, role);
  if (role === "organizer") {
    const admins = await q<{ id: number }>(`SELECT id FROM users WHERE role = 'admin'`);
    for (const a of admins) await notify(a.id, `New organizer application from ${name}.`, "/admin");
    redirect("/org");
  }
  redirect("/setup");
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = s(f, "email").toLowerCase(), password = s(f, "password");
  const u = await one<{ id: number; password_hash: string; role: Role; onboarded: boolean }>(`SELECT id, password_hash, role, onboarded FROM users WHERE email = $1`, [email]);
  if (!u || !(await bcrypt.compare(password, u.password_hash))) return { error: "Wrong email or password." };
  await createSession(u.id, u.role);
  redirect(homeFor(u));
}

export async function demoLogin(email: string) {
  const u = await one<{ id: number; role: Role; onboarded: boolean }>(`SELECT id, role, onboarded FROM users WHERE email = $1`, [email]);
  if (!u) redirect("/login");
  await createSession(u.id, u.role);
  redirect(homeFor(u));
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function setTheme(theme: "light" | "dark") {
  (await cookies()).set("theme", theme, { path: "/", maxAge: 60 * 60 * 24 * 365 });
}

/* ---------- Player profile ---------- */

export async function saveSetup(_: FormState, f: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "player") redirect(homeFor(u));
  const games = f.getAll("games").map(String).filter((g) => GAME_NAMES.includes(g));
  const main = s(f, "main") || games[0];
  if (!games.length) return { error: "Pick at least one game." };
  for (const g of games) if (!s(f, `rank_${g}`) || !s(f, `role_${g}`)) return { error: `Add your rank and main role for ${g}.` };
  await q(`DELETE FROM player_games WHERE user_id = $1`, [u.id]);
  for (const g of games)
    await q(`INSERT INTO player_games (user_id, game, ign, rank, rank_value, role, is_main) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [u.id, g, s(f, `ign_${g}`), s(f, `rank_${g}`), rankValue(g, s(f, `rank_${g}`)), s(f, `role_${g}`), g === main]);
  const clips = [s(f, "clip1"), s(f, "clip2"), s(f, "clip3")].filter(Boolean).join("\n");
  await q(`UPDATE users SET days = $2, slots = $3, clips = $4, city = COALESCE(NULLIF($5, ''), city), onboarded = true WHERE id = $1`,
    [u.id, f.getAll("days").join(","), f.getAll("slots").join(","), clips, s(f, "city")]);
  redirect(withToast("/home", "Profile ready. Welcome to EspHub!"));
}

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser(["player"]);
  const name = s(f, "name");
  if (name.length < 2) return { errors: { name: "Enter a display name" } };
  await q(`UPDATE users SET name = $2, city = $3, bio = $4, contact = $5, days = $6, slots = $7, clips = $8 WHERE id = $1`,
    [u.id, name, s(f, "city"), s(f, "bio"), s(f, "contact"), f.getAll("days").join(","), f.getAll("slots").join(","),
      [s(f, "clip1"), s(f, "clip2"), s(f, "clip3")].filter(Boolean).join("\n")]);
  for (const g of await q<{ game: string }>(`SELECT game FROM player_games WHERE user_id = $1`, [u.id])) {
    const rank = s(f, `rank_${g.game}`), role = s(f, `role_${g.game}`);
    if (rank && role) await q(`UPDATE player_games SET rank = $3, rank_value = $4, role = $5, ign = $6 WHERE user_id = $1 AND game = $2`,
      [u.id, g.game, rank, rankValue(g.game, rank), role, s(f, `ign_${g.game}`)]);
  }
  redirect(withToast("/profile", "Profile saved"));
}

export async function updateSettings(f: FormData) {
  const u = await requireUser();
  await q(`UPDATE users SET who_can_invite = $2, visibility = $3 WHERE id = $1`, [u.id, s(f, "who_can_invite") || "everyone", s(f, "visibility") || "everyone"]);
  redirect(withToast("/settings", "Settings saved"));
}

/* ---------- Invites and teams ---------- */

export async function sendInvite(f: FormData) {
  const u = await requireUser(["player"]);
  const to = Number(f.get("to"));
  const target = await one<{ id: number; name: string; city: string; who_can_invite: string }>(`SELECT id, name, city, who_can_invite FROM users WHERE id = $1 AND role = 'player'`, [to]);
  if (!target) redirect("/players");
  const back = s(f, "back") || `/players/${to}`;
  if (target.who_can_invite === "nobody" || (target.who_can_invite === "city" && target.city !== u.city))
    redirect(withToast(back, `${target.name} only accepts invites from ${target.who_can_invite === "city" ? "players in their city" : "people they know"}`));
  const today = await one<{ n: number }>(`SELECT count(*)::int AS n FROM invites WHERE from_id = $1 AND created_at > now() - interval '1 day'`, [u.id]);
  if ((today?.n ?? 0) >= 20) redirect(withToast(back, "Daily invite limit reached (20). Try again tomorrow."));
  if (await one(`SELECT id FROM invites WHERE from_id = $1 AND to_id = $2 AND status = 'pending'`, [u.id, to])) redirect(withToast(back, "Invite already pending"));
  const game = s(f, "game");
  const team = await one<{ id: number; name: string }>(`SELECT t.id, t.name FROM teams t WHERE t.captain_id = $1 AND t.game = $2 ORDER BY t.created_at LIMIT 1`, [u.id, game]);
  await q(`INSERT INTO invites (from_id, to_id, team_id, game, message) VALUES ($1,$2,$3,$4,$5)`, [u.id, to, team?.id ?? null, game, s(f, "message")]);
  await notify(to, `${u.name} invited you${team ? ` to ${team.name}` : ""} (${game}).`, "/notifications");
  revalidatePath("/players");
  redirect(withToast(back, `Invite sent to ${target.name}`));
}

export async function respondInvite(f: FormData) {
  const u = await requireUser(["player"]);
  const id = Number(f.get("id")), accept = f.get("accept") === "1";
  const inv = await one<{ id: number; from_id: number; team_id: number | null; game: string }>(`SELECT * FROM invites WHERE id = $1 AND to_id = $2 AND status = 'pending'`, [id, u.id]);
  const back = s(f, "back") || "/notifications";
  if (!inv) redirect(back);
  await q(`UPDATE invites SET status = $2 WHERE id = $1`, [id, accept ? "accepted" : "declined"]);
  if (!accept) {
    await notify(inv.from_id, `${u.name} declined your invite.`, `/players/${u.id}`);
    redirect(withToast(back, "Invite declined", `invite:${id}`));
  }
  let joined = "";
  if (inv.team_id) {
    const team = await getTeam(inv.team_id);
    const already = team && (await one(`SELECT 1 FROM team_members m JOIN teams t ON t.id = m.team_id WHERE m.user_id = $1 AND t.game = $2`, [u.id, team.game]));
    if (team && !already && team.member_count < gameInfo(team.game).teamSize + 1) {
      const pg = await one<{ role: string }>(`SELECT role FROM player_games WHERE user_id = $1 AND game = $2`, [u.id, team.game]);
      await q(`INSERT INTO team_members (team_id, user_id, role_label) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [team.id, u.id, pg?.role ?? ""]);
      joined = team.name;
    }
  }
  await notify(inv.from_id, `${u.name} accepted your invite${joined ? ` and joined ${joined}` : ""}. You can now see each other's contact.`, `/players/${u.id}`);
  redirect(withToast(back, joined ? `You joined ${joined}` : "Invite accepted. You can now see each other's contact."));
}

export async function createTeam(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser(["player"]);
  const name = s(f, "name"), game = s(f, "game");
  if (name.length < 2) return { errors: { name: "Give your team a name" } };
  if (!GAME_NAMES.includes(game)) return { errors: { game: "Choose a game" } };
  if (await one(`SELECT id FROM teams WHERE lower(name) = lower($1) AND game = $2`, [name, game])) return { errors: { name: `${name} is already taken in ${game}. Try ${name} PK or ${name} ${u.city || "FSD"}.` } };
  const pg = await one<{ role: string }>(`SELECT role FROM player_games WHERE user_id = $1 AND game = $2`, [u.id, game]);
  const t = await one<{ id: number }>(`INSERT INTO teams (name, game, city, captain_id) VALUES ($1,$2,$3,$4) RETURNING id`, [name, game, s(f, "city") || u.city, u.id]);
  await q(`INSERT INTO team_members (team_id, user_id, role_label) VALUES ($1,$2,$3)`, [t!.id, u.id, pg?.role ?? "Captain"]);
  redirect(withToast(`/team/${t!.id}`, "Team created. Invite players to fill your roster."));
}

export async function leaveTeam(f: FormData) {
  const u = await requireUser(["player"]);
  const tid = Number(f.get("team"));
  const team = await getTeam(tid);
  if (!team) redirect("/team");
  if (team.captain_id === u.id) {
    await q(`DELETE FROM teams WHERE id = $1`, [tid]);
    redirect(withToast("/team", `${team.name} was deleted`));
  }
  await q(`DELETE FROM team_members WHERE team_id = $1 AND user_id = $2`, [tid, u.id]);
  await notify(team.captain_id, `${u.name} left ${team.name}.`, `/team/${tid}`);
  redirect(withToast("/team", `You left ${team.name}`));
}

export async function removeMember(f: FormData) {
  const u = await requireUser(["player"]);
  const tid = Number(f.get("team")), uid = Number(f.get("user"));
  const team = await getTeam(tid);
  if (!team || team.captain_id !== u.id || uid === u.id) redirect(`/team/${tid}`);
  await q(`DELETE FROM team_members WHERE team_id = $1 AND user_id = $2`, [tid, uid]);
  await notify(uid, `You were removed from ${team.name}.`, "/team");
  redirect(withToast(`/team/${tid}`, "Player removed"));
}

/* ---------- Event registration ---------- */

export async function registerTeam(f: FormData) {
  const u = await requireUser(["player"]);
  const ev = await getEvent(Number(f.get("event")));
  const team = await getTeam(Number(f.get("team")));
  if (!ev || !team || team.captain_id !== u.id) redirect("/events");
  const { ok } = await eligibility(ev, team);
  if (!ok) redirect(withToast(`/events/${ev.id}`, "Your team doesn't meet the requirements yet"));
  const full = ev.reg_count >= ev.slots;
  await q(`INSERT INTO registrations (event_id, team_id, status) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [ev.id, team.id, full ? "waitlist" : "confirmed"]);
  for (const m of await teamMembers(team.id))
    if (m.id !== u.id) await notify(m.id, full ? `${team.name} joined the waitlist for ${ev.title}.` : `${team.name} is registered for ${ev.title} (${fmtDateTime(ev.starts_at)}).`, `/events/${ev.id}`);
  await notify(ev.organizer_id, `${team.name} ${full ? "joined the waitlist for" : "registered for"} ${ev.title}.`, `/org/events/${ev.id}`);
  redirect(`/events/${ev.id}/done?team=${team.id}`);
}

/* ---------- Organizer ---------- */

export async function saveEvent(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser(["organizer"]);
  const publish = f.get("intent") === "publish";
  const errors: Record<string, string> = {};
  const title = s(f, "title"), game = s(f, "game"), when = s(f, "starts_at"), format = s(f, "format") || "Online", city = s(f, "city");
  const slots = Number(s(f, "slots")), teamSize = Number(s(f, "team_size")) || gameInfo(game).teamSize;
  if (!GAME_NAMES.includes(game)) errors.game = "Choose a game";
  if (title.length < 3) errors.title = "Add a title for your event";
  if (!when) errors.starts_at = "Choose a date and time";
  else if (new Date(fromLocalInput(when)) < new Date()) errors.starts_at = "Pick a time in the future";
  if (!Number.isInteger(slots) || slots < 2) errors.slots = "Enter at least 2 slots";
  if (format === "LAN" && !city) errors.city = "LAN events need a city";
  if (publish && s(f, "rules").length < 10) errors.rules = "Write the event rules before publishing";
  if (Object.keys(errors).length) return { errors };
  if (publish && u.org_status !== "approved") return { error: "Your organizer account is waiting for approval. Save as draft for now." };
  const minRank = s(f, "min_rank");
  const starts = fromLocalInput(when);
  const closes = s(f, "reg_closes") ? fromLocalInput(s(f, "reg_closes")) : new Date(new Date(starts).getTime() - 86400000).toISOString();
  const id = Number(f.get("id")) || null;
  const vals = [u.id, title, game, starts, format, format === "LAN" ? city : "", slots, teamSize, minRank === "" ? null : Number(minRank), s(f, "description"), s(f, "rules"), s(f, "prize"), publish ? "open" : "draft", closes];
  let eid = id;
  if (id) {
    const before = await getEvent(id);
    if (!before || before.organizer_id !== u.id) redirect("/org");
    await q(`UPDATE events SET title=$2, game=$3, starts_at=$4, format=$5, city=$6, slots=$7, team_size=$8, min_rank_value=$9, description=$10, rules=$11, prize=$12, status=$13, reg_closes=$14 WHERE id=$15 AND organizer_id=$1`, [...vals, id]);
    if (before.status === "open" && new Date(before.starts_at).getTime() !== new Date(starts).getTime()) await notifyTimeChange(id, title, starts);
  } else {
    const r = await one<{ id: number }>(`INSERT INTO events (organizer_id, title, game, starts_at, format, city, slots, team_size, min_rank_value, description, rules, prize, status, reg_closes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`, vals);
    eid = r!.id;
  }
  redirect(withToast(publish ? "/org" : `/org/events/${eid}`, publish ? "Event published" : "Draft saved"));
}

async function notifyTimeChange(eventId: number, title: string, starts: string) {
  const members = await q<{ user_id: number }>(`SELECT DISTINCT m.user_id FROM registrations r JOIN team_members m ON m.team_id = r.team_id WHERE r.event_id = $1`, [eventId]);
  for (const m of members) await notify(m.user_id, `Time changed: ${title} now starts ${fmtDateTime(starts)}.`, `/events/${eventId}`);
  return members.length;
}

export async function changeEventTime(f: FormData) {
  const u = await requireUser(["organizer"]);
  const ev = await getEvent(Number(f.get("id")));
  if (!ev || ev.organizer_id !== u.id || !s(f, "starts_at")) redirect("/org");
  const starts = fromLocalInput(s(f, "starts_at"));
  await q(`UPDATE events SET starts_at = $2 WHERE id = $1`, [ev.id, starts]);
  const n = await notifyTimeChange(ev.id, ev.title, starts);
  redirect(withToast(`/org/events/${ev.id}`, `Time updated. ${n} players notified.`));
}

export async function publishEvent(f: FormData) {
  const u = await requireUser(["organizer"]);
  if (u.org_status !== "approved") redirect(withToast(`/org/events/${f.get("id")}`, "Waiting for admin approval before you can publish"));
  await q(`UPDATE events SET status = 'open' WHERE id = $1 AND organizer_id = $2`, [Number(f.get("id")), u.id]);
  redirect(withToast("/org", "Event published"));
}

export async function deleteEvent(f: FormData) {
  const u = await requireUser(["organizer"]);
  await q(`DELETE FROM events WHERE id = $1 AND organizer_id = $2 AND status = 'draft'`, [Number(f.get("id")), u.id]);
  redirect(withToast("/org", "Draft deleted"));
}

export async function postNews(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser(["organizer", "admin"]);
  const title = s(f, "title"), body = s(f, "body"), game = s(f, "game") || "Events";
  const errors: Record<string, string> = {};
  if (title.length < 5) errors.title = "Write a headline";
  if (body.length < 20) errors.body = "Write a few sentences for the story";
  if (Object.keys(errors).length) return { errors };
  if (u.role === "organizer" && u.org_status !== "approved") return { error: "Your organizer account is waiting for approval." };
  await q(`INSERT INTO news (author_id, author_name, game, title, body) VALUES ($1,$2,$3,$4,$5)`, [u.id, u.name, game, title, body]);
  redirect(withToast(u.role === "admin" ? "/admin" : "/org/news", "News posted"));
}

/* ---------- Admin ---------- */

export async function reviewOrganizer(f: FormData) {
  await requireUser(["admin"]);
  const id = Number(f.get("id")), decision = s(f, "decision");
  const org = await one<{ id: number; name: string }>(`SELECT id, name FROM users WHERE id = $1 AND role = 'organizer'`, [id]);
  if (!org) redirect("/admin");
  if (decision === "approve") {
    await q(`UPDATE users SET org_status = 'approved', reject_reason = '' WHERE id = $1`, [id]);
    await notify(id, "Your organizer account is approved. You can now publish events.", "/org");
    redirect(withToast("/admin?tab=approved", `${org.name} approved`));
  }
  if (decision === "info") {
    await notify(id, `The EspHub team needs more information about your application: ${s(f, "message") || "please add proof of past events."}`, "/org");
    redirect(withToast("/admin", `Asked ${org.name} for more info`));
  }
  const reason = s(f, "reason") || "Not enough proof of past events";
  await q(`UPDATE users SET org_status = 'rejected', reject_reason = $2 WHERE id = $1`, [id, reason + (s(f, "message") ? `. ${s(f, "message")}` : "")]);
  await notify(id, `Your organizer application was not approved: ${reason}. You can update it and apply again.`, "/org");
  redirect(withToast("/admin?tab=rejected", `${org.name} rejected`));
}

export async function reapply(f: FormData) {
  const u = await requireUser(["organizer"]);
  await q(`UPDATE users SET org_status = 'pending', org_note = $2, org_links = $3 WHERE id = $1`, [u.id, s(f, "org_note"), s(f, "org_links")]);
  redirect(withToast("/org", "Application sent again"));
}

export async function setReport(f: FormData) {
  await requireUser(["admin"]);
  await q(`UPDATE reports SET status = $2 WHERE id = $1`, [Number(f.get("id")), s(f, "status")]);
  redirect(withToast("/admin/reports", s(f, "status") === "reviewed" ? "Marked as reviewed" : "Report dismissed", `report:${Number(f.get("id"))}`));
}

export async function markAllRead() {
  const u = await requireUser();
  await q(`UPDATE notifications SET read = true WHERE user_id = $1`, [u.id]);
  revalidatePath("/notifications");
}

/** Undo the last decline or report decision (offered in the toast for a few seconds). */
export async function undoLast(token: string, back: string) {
  const u = await requireUser();
  const [kind, raw] = token.split(":");
  const id = Number(raw);
  if (kind === "invite" && u.role === "player") {
    const inv = await one<{ from_id: number }>(`UPDATE invites SET status = 'pending' WHERE id = $1 AND to_id = $2 AND status = 'declined' RETURNING from_id`, [id, u.id]);
    if (inv) await q(`DELETE FROM notifications WHERE id = (SELECT id FROM notifications WHERE user_id = $1 AND text = $2 ORDER BY id DESC LIMIT 1)`, [inv.from_id, `${u.name} declined your invite.`]);
  }
  if (kind === "report" && u.role === "admin") await q(`UPDATE reports SET status = 'open' WHERE id = $1`, [id]);
  redirect(withToast(back.startsWith("/") ? back : "/", "Undone"));
}

export async function resetDemo() {
  await requireUser(["admin"]);
  await resetDemoData();
  redirect(withToast("/admin", "Demo data reset to the starting sample data"));
}
