const TZ = "Asia/Karachi";

export function fmtDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
}
export function fmtTime(d: string | Date) {
  return new Date(d).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
}
export function fmtDateTime(d: string | Date) {
  return `${fmtDate(d)} · ${fmtTime(d)}`;
}
export function ago(d: string | Date) {
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  const days = Math.floor(s / 86400);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}
export function countdown(d: string | Date) {
  const s = (new Date(d).getTime() - Date.now()) / 1000;
  if (s <= 0) return "Started";
  const days = Math.floor(s / 86400), hours = Math.floor((s % 86400) / 3600);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h ${Math.floor((s % 3600) / 60)}m`;
}
/** Value for <input type="datetime-local"> in Pakistan time. */
export function toLocalInput(d: string | Date) {
  const t = new Date(new Date(d).getTime() + 5 * 3600000);
  return t.toISOString().slice(0, 16);
}
/** Parse a datetime-local value entered in Pakistan time. */
export function fromLocalInput(v: string) {
  return new Date(new Date(v + ":00Z").getTime() - 5 * 3600000).toISOString();
}
export const initial = (name: string) => (name || "?").replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "?";
