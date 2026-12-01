/**
 * Hostel stay calendar helpers shared by the main API.
 * Stay days are Vietnam (Asia/Ho_Chi_Minh) calendar labels, not host-local days.
 */

export const HOSTEL_BUSINESS_TIME_ZONE = process.env.COZORO_TIMEZONE || "Asia/Ho_Chi_Minh";

export function businessTodayKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: HOSTEL_BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);
}

export function formatHostelBookingDateKey(value: unknown): string {
  if (value == null || value === "") {
    return "";
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const normalized = /T|Z$|[+-]\d{2}:?\d{2}$/.test(trimmed)
      ? trimmed
      : trimmed.replace(" ", "T");
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : "";
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return "";
    }
    return value.toISOString().slice(0, 10);
  }
  const parsed = new Date(value as string | number);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return parsed.toISOString().slice(0, 10);
}

/** YYYY-MM-DD → UTC noon for night counts (host-TZ independent). */
export function parseHostelStayDate(value: string): Date {
  const key = formatHostelBookingDateKey(value);
  if (!key) {
    return new Date(NaN);
  }
  return new Date(`${key}T12:00:00.000Z`);
}

export function hostelStayNights(checkIn: string, checkOut: string): number {
  const start = parseHostelStayDate(checkIn);
  const end = parseHostelStayDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000));
}

/** Parse sheet dd/mm/yyyy or ISO date into a YYYY-MM-DD Vietnam stay key. */
export function parseSheetOrIsoDateKey(value: string): string {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }
  // Sheets often appends a time (`15/03/2026 0:00:00`); only take the date part.
  const slash = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (slash) {
    const d = Number(slash[1]);
    const m = Number(slash[2]);
    const yearRaw = Number(slash[3]);
    const y = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
    if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(y)) {
      return "";
    }
    if (m < 1 || m > 12 || d < 1 || d > 31) {
      return "";
    }
    return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  return formatHostelBookingDateKey(raw);
}

export function isHostelShortTermContractCode(maHd: string | null | undefined): boolean {
  return String(maHd ?? "")
    .trim()
    .toUpperCase()
    .startsWith("SHORTTERM");
}

/**
 * Classify a hostel sheet row for the manager current/past guest lists.
 * Removed rows (`Hiện còn ở = -1`) never count as current, but still appear in past
 * once checkout is before today — the active-client cache alone would hide them.
 */
export function classifyHostelGuestStayBucket(
  input: { checkInRaw: string; checkOutRaw: string; activeStay?: string },
  todayKey: string = businessTodayKey()
): "current" | "past" | "other" {
  const checkIn = parseSheetOrIsoDateKey(input.checkInRaw);
  const checkOut = parseSheetOrIsoDateKey(input.checkOutRaw);
  const removed = String(input.activeStay ?? "").trim() === "-1";

  if (checkOut && checkOut < todayKey) {
    return "past";
  }
  if (!checkIn || !checkOut) {
    return "other";
  }
  if (!removed && checkIn <= todayKey && checkOut >= todayKey) {
    return "current";
  }
  return "other";
}
