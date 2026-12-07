import { q, one } from "./db";
import { gameInfo, sharedHours } from "./games";
import type { User } from "./auth";

export type PlayerGame = { user_id: number; game: string; ign: string; rank: string; rank_value: number; role: string; is_main: boolean };
export type EventRow = {
  id: number; organizer_id: number; org_name: string; title: string; game: string; starts_at: string; format: string; city: string; slots: number;
  team_size: number; min_rank_value: number | null; description: string; rules: string; prize: string; status: string; reg_closes: string | null; reg_count: number; wait_count: number;
};
export type TeamRow = { id: number; name: string; game: string; city: string; captain_id: number; captain_name: string; member_count: number };

export const gamesOf = (uid: number) => q<PlayerGame>(`SELECT * FROM player_games WHERE user_id = $1 ORDER BY is_main DESC, game`, [uid]);

export async function mainGame(uid: number) {
  return (await gamesOf(uid))[0] ?? null;
}

export async function findPlayers(viewer: User, f: { game: string; roles: string[]; city: string; minRank: number; available: boolean }) {
  const params: unknown[] = [viewer.id, f.game];
  let sql = `SELECT u.id, u.name, u.city, u.days, u.slots, pg.rank, pg.rank_value, pg.role, pg.game
    FROM users u JOIN player_games pg ON pg.user_id = u.id
    WHERE u.role = 'player' AND u.onboarded AND u.id <> $1 AND pg.game = $2 AND u.visibility = 'everyone'`;
  if (f.roles.length) { params.push(f.roles); sql += ` AND pg.role = ANY($${params.length})`; }
  if (f.city) { params.push(f.city); sql += ` AND u.city = $${params.length}`; }
  if (f.minRank > 0) { params.push(f.minRank); sql += ` AND pg.rank_value >= $${params.length}`; }
  const rows = await q<any>(sql + ` ORDER BY pg.rank_value DESC, u.name`, params);
  const invited = new Set((await q<{ to_id: number }>(`SELECT to_id FROM invites WHERE from_id = $1 AND status = 'pending'`, [viewer.id])).map((r) => r.to_id));
  const today = new Date().toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Karachi" });
  return rows
    .map((r) => ({ ...r, shared: sharedHours(viewer, r), invited: invited.has(r.id) }))
    .filter((r) => !f.available || r.days.split(",").includes(today))
    .sort((a, b) => b.shared - a.shared || b.rank_value - a.rank_value);
}

export async function suggestedPlayers(viewer: User, limit = 3) {
  const mg = await mainGame(viewer.id);
  if (!mg) return [];
  const mates = new Set((await q<{ user_id: number }>(`SELECT user_id FROM team_members WHERE team_id IN (SELECT team_id FROM team_members WHERE user_id = $1)`, [viewer.id])).map((r) => r.user_id));
  return (await findPlayers(viewer, { game: mg.game, roles: [], city: "", minRank: 0, available: false })).filter((p) => !mates.has(p.id)).slice(0, limit);
}

export const getUser = (id: number) => one<User>(`SELECT * FROM users WHERE id = $1`, [id]);

export async function inviteBetween(a: number, b: number) {
  return one<{ id: number; status: string; from_id: number }>(
    `SELECT id, status, from_id FROM invites WHERE (from_id = $1 AND to_id = $2) OR (from_id = $2 AND to_id = $1) ORDER BY (status = 'accepted') DESC, created_at DESC LIMIT 1`, [a, b]);
}

export const myTeams = (uid: number) => q<TeamRow>(`SELECT t.*, u.name AS captain_name, (SELECT count(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count
  FROM teams t JOIN users u ON u.id = t.captain_id WHERE t.id IN (SELECT team_id FROM team_members WHERE user_id = $1) ORDER BY t.created_at`, [uid]);

export const getTeam = (id: number) => one<TeamRow>(`SELECT t.*, u.name AS captain_name, (SELECT count(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count
  FROM teams t JOIN users u ON u.id = t.captain_id WHERE t.id = $1`, [id]);

export const teamMembers = (tid: number) => q<{ id: number; name: string; role_label: string; rank: string | null; rank_value: number | null }>(
  `SELECT u.id, u.name, m.role_label, pg.rank, pg.rank_value FROM team_members m JOIN users u ON u.id = m.user_id
   JOIN teams t ON t.id = m.team_id LEFT JOIN player_games pg ON pg.user_id = u.id AND pg.game = t.game WHERE m.team_id = $1 ORDER BY (u.id = t.captain_id) DESC, u.name`, [tid]);

const EVENT_SQL = `SELECT e.*, u.name AS org_name,
  (SELECT count(*)::int FROM registrations r WHERE r.event_id = e.id AND r.status = 'confirmed') AS reg_count,
  (SELECT count(*)::int FROM registrations r WHERE r.event_id = e.id AND r.status = 'waitlist') AS wait_count
  FROM events e JOIN users u ON u.id = e.organizer_id`;

export async function listEvents(f: { game?: string; format?: string; city?: string } = {}) {
  const params: unknown[] = [];
  let sql = `${EVENT_SQL} WHERE e.status = 'open' AND e.starts_at > now() - interval '1 day'`;
  if (f.game) { params.push(f.game); sql += ` AND e.game = $${params.length}`; }
  if (f.format) { params.push(f.format); sql += ` AND e.format = $${params.length}`; }
  if (f.city) { params.push(f.city); sql += ` AND e.city = $${params.length}`; }
  return q<EventRow>(sql + ` ORDER BY e.starts_at`, params);
}
export const getEvent = (id: number) => one<EventRow>(`${EVENT_SQL} WHERE e.id = $1`, [id]);
export const orgEvents = (oid: number) => q<EventRow>(`${EVENT_SQL} WHERE e.organizer_id = $1 ORDER BY e.status = 'draft', e.starts_at`, [oid]);

export async function myRegistrations(uid: number) {
  return q<EventRow & { team_name: string; reg_status: string }>(`${EVENT_SQL.replace("FROM events e", "FROM registrations rg JOIN teams tm ON tm.id = rg.team_id JOIN events e ON e.id = rg.event_id").replace("SELECT e.*", "SELECT e.*, tm.name AS team_name, rg.status AS reg_status")}
    WHERE tm.id IN (SELECT team_id FROM team_members WHERE user_id = $1) AND e.starts_at > now() - interval '1 day' ORDER BY e.starts_at`, [uid]);
}

export type Check = { ok: boolean; label: string };
/** Can this team register for this event? Returns one line per requirement. */
export async function eligibility(ev: EventRow, team: TeamRow | null) {
  const checks: Check[] = [];
  if (!team) return { ok: false, checks: [{ ok: false, label: `You need a ${ev.game} team that you captain` }] };
  const members = await teamMembers(team.id);
  checks.push({ ok: team.game === ev.game, label: team.game === ev.game ? `Team plays ${ev.game}` : `${team.name} plays ${team.game}, this event is ${ev.game}` });
  checks.push({ ok: members.length >= ev.team_size, label: members.length >= ev.team_size ? `${members.length} of ${ev.team_size} players` : `Needs ${ev.team_size} players, you have ${members.length}` });
  if (ev.min_rank_value !== null && ev.min_rank_value !== undefined) {
    const min = gameInfo(ev.game).ranks[ev.min_rank_value];
    const low = members.filter((m) => (m.rank_value ?? -1) < (ev.min_rank_value as number));
    checks.push({ ok: !low.length, label: low.length ? `${low.map((m) => m.name).join(", ")} below ${min}` : `Everyone is ${min} or higher` });
  }
  const closed = ev.reg_closes && new Date(ev.reg_closes) < new Date();
  if (closed) checks.push({ ok: false, label: "Registration has closed" });
  return { ok: checks.every((c) => c.ok), checks };
}

export async function teamRegistration(eventId: number, uid: number) {
  return one<{ status: string; team_name: string; team_id: number }>(`SELECT r.status, t.name AS team_name, t.id AS team_id FROM registrations r JOIN teams t ON t.id = r.team_id
    WHERE r.event_id = $1 AND t.id IN (SELECT team_id FROM team_members WHERE user_id = $2) LIMIT 1`, [eventId, uid]);
}

export const eventRegistrations = (eventId: number) => q<{ team_id: number; team_name: string; captain_name: string; members: number; status: string; created_at: string }>(
  `SELECT t.id AS team_id, t.name AS team_name, u.name AS captain_name, (SELECT count(*)::int FROM team_members m WHERE m.team_id = t.id) AS members, r.status, r.created_at
   FROM registrations r JOIN teams t ON t.id = r.team_id JOIN users u ON u.id = t.captain_id WHERE r.event_id = $1 ORDER BY r.status, r.created_at`, [eventId]);

export const pendingInvites = (uid: number) => q<{ id: number; from_id: number; from_name: string; team_name: string | null; game: string; message: string; created_at: string }>(
  `SELECT i.id, i.from_id, u.name AS from_name, t.name AS team_name, i.game, i.message, i.created_at FROM invites i JOIN users u ON u.id = i.from_id
   LEFT JOIN teams t ON t.id = i.team_id WHERE i.to_id = $1 AND i.status = 'pending' ORDER BY i.created_at DESC`, [uid]);

export const notifications = (uid: number) => q<{ id: number; text: string; link: string; read: boolean; created_at: string }>(
  `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`, [uid]);

export async function unreadCount(uid: number) {
  const r = await one<{ n: number }>(`SELECT (SELECT count(*) FROM notifications WHERE user_id = $1 AND NOT read)::int + (SELECT count(*) FROM invites WHERE to_id = $1 AND status = 'pending')::int AS n`, [uid]);
  return r?.n ?? 0;
}

export const listNews = (game?: string) => game
  ? q<any>(`SELECT * FROM news WHERE game = $1 ORDER BY created_at DESC`, [game])
  : q<any>(`SELECT * FROM news ORDER BY created_at DESC`);
export const getNews = (id: number) => one<any>(`SELECT * FROM news WHERE id = $1`, [id]);

export const applications = (status: string) => q<User & { created_at: string }>(`SELECT * FROM users WHERE role = 'organizer' AND org_status = $1 ORDER BY created_at`, [status]);
export const reports = (status: string) => q<any>(`SELECT * FROM reports WHERE status = $1 ORDER BY CASE risk WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END, id`, [status]);

export async function notify(uid: number, text: string, link = "") {
  await q(`INSERT INTO notifications (user_id, text, link) VALUES ($1,$2,$3)`, [uid, text, link]);
}
