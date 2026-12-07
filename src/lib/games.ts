export type GameInfo = { name: string; short: string; ranks: string[]; roles: string[]; teamSize: number; genre: string };

const tiers = (names: string[], top: string[] = []) => [...names.flatMap((n) => [`${n} 1`, `${n} 2`, `${n} 3`]), ...top];

export const GAMES: GameInfo[] = [
  { name: "PUBG Mobile", short: "PUBG", genre: "Battle royale", ranks: ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Crown", "Ace", "Conqueror"], roles: ["IGL", "Fragger", "Support", "Sniper"], teamSize: 4 },
  { name: "Valorant", short: "VAL", genre: "Tactical shooter", ranks: tiers(["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal"], ["Radiant"]), roles: ["Duelist", "Controller", "Sentinel", "Initiator", "IGL"], teamSize: 5 },
  { name: "Free Fire", short: "FF", genre: "Battle royale", ranks: ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Heroic", "Grandmaster"], roles: ["Rusher", "Sniper", "Support", "IGL"], teamSize: 4 },
  { name: "COD Mobile", short: "CODM", genre: "Shooter", ranks: ["Rookie", "Veteran", "Elite", "Pro", "Master", "Grandmaster", "Legendary"], roles: ["Slayer", "Objective", "Anchor", "Support"], teamSize: 5 },
];

export const GAME_NAMES = GAMES.map((g) => g.name);
export const gameInfo = (name: string) => GAMES.find((g) => g.name === name) ?? GAMES[0];
export const rankValue = (game: string, rank: string) => Math.max(0, gameInfo(game).ranks.indexOf(rank));

export const CITIES = ["Faisalabad", "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Multan", "Chiniot", "Gujranwala", "Sargodha", "Peshawar"];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOTS = [
  { key: "morning", label: "Morning", time: "6 AM – 12 PM", hours: 6 },
  { key: "afternoon", label: "Afternoon", time: "12 – 6 PM", hours: 6 },
  { key: "evening", label: "Evening", time: "6 – 11 PM", hours: 5 },
  { key: "late", label: "Late night", time: "11 PM – 3 AM", hours: 4 },
];

const list = (s: string) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);

/** Hours per week two players are both usually free. */
export function sharedHours(a: { days: string; slots: string }, b: { days: string; slots: string }) {
  const days = list(a.days).filter((d) => list(b.days).includes(d)).length;
  const hours = SLOTS.filter((s) => list(a.slots).includes(s.key) && list(b.slots).includes(s.key)).reduce((t, s) => t + s.hours, 0);
  return days * hours;
}

export const splitList = list;

export const INVITE_MESSAGES = ["Want to team up for tonight?", "Join my team for the next event?", "Let's play a few matches."];
