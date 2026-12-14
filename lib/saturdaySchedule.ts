// ── Saturday class schedule (standing + rolling next 4) ─────────────
// Single source of truth for /saturday.
// Weekly: Chuck/Website refresh saturdayUpcoming to the next 4 Saturdays.
// Off dates: Jason tells Chuck → update status/reason here; then push.

export type SaturdayStatus = "Open" | "No classes";

export type SaturdayStandingClass = {
  name: string;
  time: string;
};

/** Standing Saturday block — always shown on /saturday. */
export const saturdayStandingSchedule: SaturdayStandingClass[] = [
  { name: "Basics and Tournament Prep", time: "9:15–10:00 AM" },
  { name: "Sparring and Endurance", time: "10:00–10:45 AM" },
  { name: "Weapons", time: "10:45–11:30 AM" },
];

export type SaturdayDateEntry = {
  /** ISO date YYYY-MM-DD for sorting/stable keys */
  date: string;
  /** Public display label, e.g. "October 3, 2026" */
  label: string;
  status: SaturdayStatus;
  /** Shown when status is "No classes" */
  reason?: string;
};

/**
 * Rolling window: exactly the next 4 Saturdays (refresh weekly).
 * Rolled 2026-12-14: Dec 19 Open; Dec 26 No classes; Jan 2, 2027 No classes; Jan 9, 2027 Open
 * (holiday closure, Jason confirmed Nov 25: closed Thu Dec 24, 2026 through Sat Jan 2, 2027; classes resume Mon Jan 4).
 */
export const saturdayUpcoming: SaturdayDateEntry[] = [
  { date: "2026-12-19", label: "December 19, 2026", status: "Open" },
  {
    date: "2026-12-26",
    label: "December 26, 2026",
    status: "No classes",
    reason: "Holiday closure",
  },
  {
    date: "2027-01-02",
    label: "January 2, 2027",
    status: "No classes",
    reason: "Holiday closure",
  },
  { date: "2027-01-09", label: "January 9, 2027", status: "Open" },
];

/** @deprecated Use saturdayUpcoming — kept as alias for older imports. */
export const saturdayMonthAhead = saturdayUpcoming;

/** Public footer note — keep ProspectMA.com/saturday in the copy. */
export const saturdayAvailabilityNote =
  "Saturday classes depend on instructor availability. Classes may be off for tournaments or events. ProspectMA.com/saturday.";

/** Heading for the rolling upcoming-Saturdays section. */
export const saturdayUpcomingHeading = "Upcoming Saturdays";

/** @deprecated Use saturdayUpcomingHeading */
export const saturdayMonthAheadHeading = saturdayUpcomingHeading;
