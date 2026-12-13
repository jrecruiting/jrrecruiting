// Multi-year agreement helpers (Freshman/Sophomore/Junior packages).
// The first year is paid at checkout; every later year is invoiced by the
// admin, who is reminded by Player.nextYearDueAt.

const DAY_MS = 24 * 60 * 60 * 1000;

/** How many days ahead a due date starts counting as "due soon". */
export const DUE_SOON_DAYS = 30;

/**
 * Same calendar day `years` later. Anchored at midday UTC so the date shown
 * in Pacific time never slips a day. Feb 29 lands on Mar 1 in a non-leap
 * year (Date.UTC's normal overflow), never an invalid date.
 */
export function addYears(date: Date, years: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear() + years, date.getUTCMonth(), date.getUTCDate(), 12));
}

export type DueStatus = "overdue" | "due-soon" | "upcoming";

export function dueStatus(dueAt: Date, now = new Date()): DueStatus {
  const diff = dueAt.getTime() - now.getTime();
  if (diff < 0) return "overdue";
  if (diff <= DUE_SOON_DAYS * DAY_MS) return "due-soon";
  return "upcoming";
}

/** "Year 2 of 2" for the next unpaid year of an agreement. */
export function nextYearLabel(agreementYearsPaid: number, agreementYears: number): string {
  return `Year ${agreementYearsPaid + 1} of ${agreementYears}`;
}
