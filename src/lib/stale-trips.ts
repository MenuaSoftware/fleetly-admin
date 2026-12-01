const MAX_HOURS = 24 * 90;

/** A whole number of hours from 1 to 2160, or null. Same bounds as the API (fleetly#31). */
export function parseHours(value: string | undefined | null): number | null {
  if (!value) return null;
  const hours = Number(value);
  return Number.isInteger(hours) && hours >= 1 && hours <= MAX_HOURS ? hours : null;
}

/**
 * When an active trip counts as "open too long" (fleetly#31). A setting,
 * not a number in code: STALE_TRIP_AFTER_HOURS on the deployment. Unset
 * means the shortcut is not shown; ?openLongerThan=N still works.
 */
export function staleTripAfterHours(): number | null {
  return parseHours(process.env.STALE_TRIP_AFTER_HOURS);
}
