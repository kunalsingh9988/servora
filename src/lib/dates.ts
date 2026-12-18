/**
 * Business reporting uses Asia/Kolkata; storage is UTC.
 * All presentation goes through Intl so the outlet timezone is applied.
 */
export const BUSINESS_TZ = "Asia/Kolkata";

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: BUSINESS_TZ,
});

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: BUSINESS_TZ,
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: BUSINESS_TZ,
});

export function formatTime(d: string | Date) {
  return timeFmt.format(new Date(d));
}
export function formatDate(d: string | Date) {
  return dateFmt.format(new Date(d));
}
export function formatDateTime(d: string | Date) {
  return dateTimeFmt.format(new Date(d));
}

export function timeAgo(d: string | Date) {
  const secs = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  return formatDate(d);
}

export function minutesSince(d: string | Date) {
  return Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 60000));
}
