import bcrypt from "bcryptjs";
import { rankValue } from "./games";

type Raw = (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;

// Dates are relative to "now" so the sample events always look upcoming.
const day = 86400000;
const at = (days: number, hourPk: number) => {
  const d = new Date(Date.now() + days * day);
  d.setUTCHours(hourPk - 5, 0, 0, 0); // Pakistan time is UTC+5
  return d.toISOString();
};

type P = { name: string; city: string; bio?: string; days: string; slots: string; games: [string, string, string, string, boolean][]; email?: string };

const players: P[] = [
  { name: "Husnain", email: "husnain@esphub.pk", city: "Faisalabad", bio: "IGL main. Looking for a squad.", days: "Mon,Wed,Fri,Sat", slots: "evening,late",
    games: [["PUBG Mobile", "HusnainPK", "Ace", "IGL", true], ["Valorant", "Husnain#PK1", "Gold 2", "Duelist", false]] },
  { name: "Hamza_7", city: "Faisalabad", days: "Mon,Tue,Wed,Fri,Sat", slots: "evening,late", games: [["PUBG Mobile", "Hamza7", "Ace", "Fragger", true], ["Valorant", "Hamza#777", "Gold 2", "Duelist", false]] },
  { name: "Ayesha_K", city: "Lahore", days: "Wed,Fri,Sat,Sun", slots: "evening", games: [["PUBG Mobile", "AyeshaK", "Crown", "Support", true], ["Valorant", "Ayesha#K11", "Platinum 1", "Controller", false]] },
  { name: "Zain_Ops", city: "Chiniot", days: "Mon,Fri,Sat", slots: "evening,late", games: [["Valorant", "ZainOps#PK", "Gold 3", "IGL", true], ["PUBG Mobile", "ZainOps", "Ace", "Sniper", false]] },
  { name: "Mahnoor", city: "Faisalabad", days: "Tue,Thu,Sat", slots: "afternoon,evening", games: [["PUBG Mobile", "Mahnoor", "Ace", "Fragger", true], ["Valorant", "Mahnoor#01", "Silver 3", "Sentinel", false]] },
  { name: "Bilal_X", city: "Faisalabad", days: "Mon,Wed,Sat,Sun", slots: "evening", games: [["Valorant", "BilalX#FSD", "Platinum 1", "Duelist", true], ["PUBG Mobile", "BilalX", "Diamond", "Support", false]] },
  { name: "Rimsha_A", city: "Lahore", days: "Fri,Sat,Sun", slots: "late", games: [["Valorant", "Rimsha#LHR", "Gold 1", "IGL", true]] },
  { name: "Saad_77", city: "Chiniot", days: "Mon,Tue,Fri", slots: "evening,late", games: [["Valorant", "Saad#77", "Silver 2", "Duelist", true], ["PUBG Mobile", "Saad77", "Crown", "Fragger", false]] },
  { name: "Hira.gg", city: "Faisalabad", days: "Wed,Thu,Sat", slots: "evening", games: [["Valorant", "Hira#GG", "Diamond 1", "Controller", true]] },
  { name: "Usman_K", city: "Faisalabad", days: "Mon,Wed,Fri,Sat", slots: "evening,late", games: [["PUBG Mobile", "UsmanK", "Ace", "IGL", true], ["Valorant", "Usman#K", "Gold 2", "IGL", false]] },
];

// Extra players who captain the other teams in the sample events.
const extraNames = ["Rafay", "Danish", "Areeba", "Talha", "Sana_M", "Fahad", "Iqra", "Moiz", "Noor", "Hassan_R", "Laiba", "Owais", "Ammar", "Zoya", "Shayan", "Hiba", "Raza", "Mehak", "Ahad", "Kinza"];
const extraCities = ["Lahore", "Karachi", "Islamabad", "Multan", "Faisalabad", "Rawalpindi", "Gujranwala"];

export async function seed(raw: Raw) {
  const hash = bcrypt.hashSync("esphub123", 8);
  const id: Record<string, number> = {};

  async function user(name: string, email: string, role: string, extra: Record<string, unknown> = {}) {
    const cols = ["name", "email", "password_hash", "role", ...Object.keys(extra)];
    const vals = [name, email, hash, role, ...Object.values(extra)];
    const rows = await raw(`INSERT INTO users (${cols.join(",")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}) RETURNING id`, vals);
    id[name] = rows[0].id;
    return rows[0].id as number;
  }
  async function games(uid: number, gs: [string, string, string, string, boolean][]) {
    for (const [game, ign, rank, role, main] of gs)
      await raw(`INSERT INTO player_games (user_id, game, ign, rank, rank_value, role, is_main) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [uid, game, ign, rank, rankValue(game, rank), role, main]);
  }
  async function team(name: string, game: string, city: string, captain: string, members: [string, string][]) {
    const rows = await raw(`INSERT INTO teams (name, game, city, captain_id) VALUES ($1,$2,$3,$4) RETURNING id`, [name, game, city, id[captain]]);
    const tid = rows[0].id as number;
    for (const [m, label] of members) await raw(`INSERT INTO team_members (team_id, user_id, role_label) VALUES ($1,$2,$3)`, [tid, id[m], label]);
    return tid;
  }

  for (const p of players) {
    const uid = await user(p.name, p.email ?? `${p.name.toLowerCase().replace(/[^a-z0-9]/g, "")}@esphub.pk`, "player",
      { city: p.city, bio: p.bio ?? "", days: p.days, slots: p.slots, onboarded: true, contact: `Discord: ${p.name.toLowerCase()}` });
    await games(uid, p.games);
  }
  const pubgRanks = ["Platinum", "Diamond", "Crown", "Ace"], valRanks = ["Silver 2", "Gold 1", "Gold 3", "Platinum 2", "Diamond 1"];
  for (let i = 0; i < extraNames.length; i++) {
    const n = extraNames[i];
    const uid = await user(n, `${n.toLowerCase().replace(/[^a-z0-9]/g, "")}@esphub.pk`, "player",
      { city: extraCities[i % extraCities.length], days: i % 2 ? "Fri,Sat,Sun" : "Mon,Wed,Sat", slots: i % 3 ? "evening" : "late", onboarded: true, contact: `Discord: ${n.toLowerCase()}` });
    if (i < 14) await games(uid, [["PUBG Mobile", n, pubgRanks[i % 4], ["IGL", "Fragger", "Support", "Sniper"][i % 4], true]]);
    else await games(uid, [["Valorant", `${n}#PK`, valRanks[i % 5], ["Duelist", "Controller", "Sentinel", "Initiator"][i % 4], true]]);
  }

  // Organizers and admin
  await user("FAST Gaming Society", "society@fast.edu.pk", "organizer", { city: "Faisalabad", org_status: "approved", org_note: "University gaming society running campus tournaments.", org_links: "instagram.com/fastgaming" });
  await user("Punjab Esports League", "pel@esphub.pk", "organizer", { city: "Lahore", org_status: "approved", org_note: "Regional LAN events across Punjab." });
  const pending: [string, string, string][] = [
    ["Karachi Gaming Club", "contact@karachigaming.pk", "We have run three LAN events with over 200 players and want to host qualifiers on EspHub."],
    ["Lahore LAN Hub", "hello@lahorelan.pk", "Gaming café in Johar Town. Weekly Free Fire and PUBG nights."],
    ["Pindi Esports", "team@pindiesports.pk", "Student-run community, 1,200 members on Discord."],
    ["Gujranwala Gamers", "gujranwalagamers@esphub.pk", "New community, first online cup planned for next month."],
    ["Multan Esports", "multan@esphub.pk", "We organise inter-college tournaments in South Punjab."],
  ];
  for (const [n, e, note] of pending) await user(n, e, "organizer", { org_status: "pending", org_note: note, org_links: `instagram.com/${n.toLowerCase().replace(/\s+/g, "")}` });
  await user("Admin Team", "admin@esphub.pk", "admin");

  // Teams
  const alpha = await team("Team Alpha", "PUBG Mobile", "Faisalabad", "Husnain", [["Husnain", "IGL"], ["Hamza_7", "Fragger"], ["Ayesha_K", "Support"], ["Zain_Ops", "Sniper"]]);
  const named: [string, string, string, string][] = [["Night Owls", "Mahnoor", "Faisalabad", "PUBG Mobile"], ["Red Zone", "Bilal_X", "Faisalabad", "PUBG Mobile"], ["Faisalabad Five", "Saad_77", "Faisalabad", "PUBG Mobile"], ["Iron Wolves", "Usman_K", "Faisalabad", "PUBG Mobile"]];
  const pubgTeams: number[] = [alpha];
  for (const [n, cap, city, game] of named) pubgTeams.push(await team(n, game, city, cap, [[cap, "IGL"]]));
  const squadNames = ["Last Circle", "Chiniot Kings", "Blue Zone", "Hot Drop", "Final Circle", "Bridge Campers", "Red Dot", "Ghost Squad", "Air Drop", "Night Raid", "Storm Riders", "Lone Wolves", "Zero Ping", "Desert Eagles"];
  for (let i = 0; i < 14; i++) pubgTeams.push(await team(squadNames[i], "PUBG Mobile", extraCities[i % extraCities.length], extraNames[i], [[extraNames[i], "IGL"]]));
  const ghost = await team("Ghost Unit", "Valorant", "Faisalabad", "Hira.gg", [["Hira.gg", "Controller"], ["Bilal_X", "Duelist"], ["Rimsha_A", "IGL"]]);
  const valTeams = [ghost];
  const valNames = ["Spike Rush", "Clutch Kings", "Phantom Five", "Plant Masters", "Headshot HQ", "Vandal Squad"];
  for (let i = 0; i < 6; i++) valTeams.push(await team(valNames[i], "Valorant", extraCities[i % extraCities.length], extraNames[14 + (i % 6)], [[extraNames[14 + (i % 6)], "IGL"]]));

  // Events
  async function event(e: Record<string, unknown>) {
    const cols = Object.keys(e);
    const rows = await raw(`INSERT INTO events (${cols.join(",")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}) RETURNING id`, Object.values(e));
    return rows[0].id as number;
  }
  const fast = id["FAST Gaming Society"], pel = id["Punjab Esports League"];
  const cup = await event({ organizer_id: fast, title: "FAST Campus Cup", game: "PUBG Mobile", starts_at: at(3, 18), format: "LAN", city: "Faisalabad", slots: 16, team_size: 4, min_rank_value: rankValue("PUBG Mobile", "Crown"),
    description: "Two days of matches between campus teams. Top 3 teams get trophies and prize money.", rules: "Squads of 4. Check in 30 minutes before your first match. Emulators are not allowed. Any cheating means removal from the event.", prize: "PKR 50,000 prize pool", reg_closes: at(2, 23) });
  const vnc = await event({ organizer_id: fast, title: "Valorant Night Cup", game: "Valorant", starts_at: at(7, 21), format: "Online", city: "", slots: 16, team_size: 5,
    description: "One-night online cup. Best of one until the final, best of three in the final.", rules: "Teams of 5. Matches are best of one, final is best of three. Check in 30 minutes before start.", prize: "PKR 20,000 + Discord Nitro", reg_closes: at(6, 23) });
  const scrims = await event({ organizer_id: fast, title: "Winter Scrims Week", game: "PUBG Mobile", starts_at: at(10, 20), format: "Online", city: "", slots: 8, team_size: 4,
    description: "A week of daily practice scrims for squads. No prizes, just games.", rules: "Squads of 4. Daily lobbies at 8 PM for 7 days.", prize: "", reg_closes: at(9, 23) });
  const punjab = await event({ organizer_id: pel, title: "Punjab Open Qualifier", game: "Valorant", starts_at: at(12, 17), format: "LAN", city: "Lahore", slots: 4, team_size: 5, min_rank_value: rankValue("Valorant", "Gold 1"),
    description: "Qualifier for the Punjab Open finals in Lahore.", rules: "Teams of 5, all players Gold 1 or higher.", prize: "Finals spot + PKR 30,000", reg_closes: at(10, 23) });
  await event({ organizer_id: pel, title: "Lahore Weekend Cup", game: "PUBG Mobile", starts_at: at(19, 19), format: "LAN", city: "Lahore", slots: 12, team_size: 4,
    description: "Weekend LAN cup at a gaming café in Lahore.", rules: "Squads of 4. Bring your own phone and earphones.", prize: "PKR 25,000", reg_closes: at(17, 23) });
  await event({ organizer_id: pel, title: "Chiniot LAN Night", game: "Free Fire", starts_at: at(27, 16), format: "LAN", city: "Chiniot", slots: 10, team_size: 4,
    description: "Free Fire night for squads from Chiniot and nearby cities.", rules: "Squads of 4. Clash squad format.", prize: "Trophies + gift cards", reg_closes: at(25, 23) });
  await event({ organizer_id: fast, title: "Midnight Squads", game: "PUBG Mobile", starts_at: at(18, 23), format: "Online", city: "", slots: 20, team_size: 4, status: "draft",
    description: "Late-night online squads tournament.", rules: "Squads of 4 verified players. Matches are best of three.", prize: "", reg_closes: at(16, 23) });

  let minutesAgo = 4000;
  const reg = async (ev: number, teams: number[]) => {
    for (const t of teams) {
      minutesAgo -= 97;
      await raw(`INSERT INTO registrations (event_id, team_id, created_at) VALUES ($1,$2, now() - ($3 || ' minutes')::interval)`, [ev, t, String(minutesAgo)]);
    }
  };
  await reg(cup, pubgTeams.slice(0, 12));
  await reg(vnc, valTeams.slice(0, 4));
  await reg(scrims, pubgTeams.slice(10, 18));
  await reg(punjab, valTeams.slice(1, 5));

  // Invites and notifications for the demo player
  await raw(`INSERT INTO invites (from_id, to_id, team_id, game, message) VALUES ($1,$2,$3,'Valorant','Join my team for the next event?')`, [id["Hira.gg"], id["Husnain"], ghost]);
  await raw(`INSERT INTO invites (from_id, to_id, team_id, game, message) VALUES ($1,$2,$3,'PUBG Mobile','Want to team up for tonight?')`, [id["Usman_K"], id["Husnain"], pubgTeams[4]]);
  const note = (uid: number, text: string, link: string) => raw(`INSERT INTO notifications (user_id, text, link) VALUES ($1,$2,$3)`, [uid, text, link]);
  await note(id["Husnain"], "FAST Campus Cup starts in 3 days. Check-in opens 30 minutes before.", `/events/${cup}`);
  await note(id["Husnain"], "Your team Team Alpha is registered for FAST Campus Cup.", `/events/${cup}`);
  await note(id["Husnain"], "New news: Pakistan qualifiers for VCT announced.", "/news");

  // News
  const news: [string, string, string, number][] = [
    ["Valorant", "Pakistan qualifiers for VCT announced", "Registration for the Pakistan qualifiers opens next week. Teams need five players. Matches will be played online over two weekends, and the top four teams move to the final. Organizers say the check-in window will close 30 minutes before the first match.", 2],
    ["PUBG Mobile", "PUBG Mobile winter update: what changed", "The winter update brings a new snow map rotation, recoil changes for two assault rifles and a ranked season reset. Squads should expect tier drops in the first week.", 26],
    ["Events", "FAST Campus Cup opens registration", "The FAST Gaming Society's Campus Cup is open for squads of four. Sixteen slots are available and registration closes two days before the event.", 50],
    ["Free Fire", "Top 5 Free Fire squads in Punjab", "We ranked the five most consistent Free Fire squads in Punjab based on results from the last three months of local events.", 74],
    ["Platform", "How verification works on EspHub", "Organizers apply once and an admin checks their past events before they can publish. This keeps events genuine and protects players from fake tournaments.", 120],
  ];
  for (const [game, title, body, hoursAgo] of news)
    await raw(`INSERT INTO news (author_id, author_name, game, title, body, created_at) VALUES (NULL, 'EspHub Desk', $1, $2, $3, now() - ($4 || ' hours')::interval)`, [game, title, body, String(hoursAgo)]);

  // Reports for the admin
  const reports: [string, string, number, string][] = [
    ["Clip link by Saad_77", "Fake clip", 4, "High"], ["Profile: Rafay", "Abusive name", 2, "High"], ["Profile: Rimsha_A", "Wrong game ID", 1, "Medium"],
    ["News post by Punjab Esports League", "Spam", 3, "Medium"], ["Event: Chiniot LAN Night", "Wrong date", 1, "Low"], ["Profile: Bilal_X", "Fake name", 1, "Low"],
  ];
  for (const [item, type, n, risk] of reports) await raw(`INSERT INTO reports (item, type, reporters, risk) VALUES ($1,$2,$3,$4)`, [item, type, n, risk]);
}
