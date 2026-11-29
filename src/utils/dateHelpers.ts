import { DateTime } from 'luxon';

const PACIFIC_TIME_ZONE = 'America/Los_Angeles';

function parsePacificDateTime(value: string): DateTime {
  const trimmed = value.trim();
  const iso = DateTime.fromISO(trimmed, { zone: PACIFIC_TIME_ZONE });
  if (iso.isValid) return iso;

  // TaskBlueprint serializes datetime columns (e.g. completed_at) as UTC SQL strings.
  return DateTime.fromSQL(trimmed.replace(/ UTC$/, ''), {
    zone: 'utc',
  }).setZone(PACIFIC_TIME_ZONE);
}

function formatPacific(value: string, pattern: string): string | undefined {
  const parsed = parsePacificDateTime(value);
  return parsed.isValid ? parsed.toFormat(pattern) : undefined;
}

function getWindowBoundary(
  pickupDate: string | null,
  timeStr: string | null,
  fallbackToEndOfDay: boolean,
): DateTime | null {
  if (!pickupDate) return null;

  const day = parsePacificDateTime(pickupDate);
  if (!day.isValid) return null;

  if (timeStr) {
    const boundary = parsePacificDateTime(
      `${pickupDate.trim()}T${timeStr.trim()}`,
    );
    if (boundary.isValid) return boundary;
  }

  return fallbackToEndOfDay ? day.endOf('day') : day.startOf('day');
}

/** Format a local Date as YYYY-MM-DD. */
export function localISODate(date: Date): string {
  return DateTime.fromJSDate(date).toISODate() ?? '';
}

/** Format a SQL YYYY-MM-DD pickup date in Pacific Time (default "Wed Oct 7"). */
export function formatPickupDate(
  dateStr: string,
  pattern = 'EEE MMM d',
): string {
  return formatPacific(dateStr, pattern) ?? dateStr;
}

/** Format a SQL date or Rails UTC timestamp into M/D in Pacific Time. */
export function formatShortStatusDate(dateStr: string): string | undefined {
  return formatPacific(dateStr, 'M/d');
}

/** Format an "HH:mm" Pacific Time string into 12-hour display (e.g. "2:00 PM"). */
export function formatTimeLabel(
  timeStr: string | null,
  compact = false,
): string | null {
  if (!timeStr) return null;

  const parsed = DateTime.fromISO(timeStr.trim(), { zone: PACIFIC_TIME_ZONE });
  if (!parsed.isValid) return null;

  if (compact) {
    return parsed.toFormat('h:mma').toLowerCase();
  }
  return parsed.toFormat('h:mm a');
}

/** Format start and end "HH:mm" Pacific Time strings into a range. */
export function formatTimeRangeAny(
  startTime: string | null,
  endTime: string | null,
  compact = false,
): string {
  const start = formatTimeLabel(startTime, compact);
  const end = formatTimeLabel(endTime, compact);
  return start && end ? `${start} - ${end}` : 'Time TBD';
}

/** Return true once the task's date (or end time if provided) has passed in Pacific Time. */
export function isTaskOverdue(
  pickupDate: string,
  endTime: string | null = null,
): boolean {
  const boundary = getWindowBoundary(pickupDate, endTime, true);
  return boundary ? Date.now() > boundary.toMillis() : false;
}

/** Return true once the task's pickup date/window has started in Pacific Time. */
export function hasTaskWindowStarted(
  pickupDate: string | null,
  startTime: string | null,
): boolean {
  const boundary = getWindowBoundary(pickupDate, startTime, false);
  return boundary ? Date.now() >= boundary.toMillis() : false;
}
