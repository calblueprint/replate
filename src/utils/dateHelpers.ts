import { DateTime } from 'luxon';

const PT = 'America/Los_Angeles';
const pt = (s: string) => {
  const t = s.trim();
  const dt = DateTime.fromISO(t, { zone: PT });
  return dt.isValid
    ? dt
    : DateTime.fromSQL(t.replace(/ UTC$/, ''), { zone: 'utc' }).setZone(PT);
};
const formatPT = (s: string, fmt: string) => {
  const d = pt(s);
  return d.isValid ? d.toFormat(fmt) : undefined;
};
const cmpWin = (d: string | null, t: string | null, after: boolean) => {
  const day = d ? pt(d) : null;
  if (!d || !day?.isValid) return false;
  const win = t ? pt(`${d.trim()}T${t.trim()}`) : null;
  const bound = win?.isValid
    ? win
    : after
      ? day.endOf('day')
      : day.startOf('day');
  return after ? Date.now() > bound.toMillis() : Date.now() >= bound.toMillis();
};

export const localISODate = (d: Date) =>
  DateTime.fromJSDate(d).toISODate() ?? '';
export const formatPickupDate = (s: string, fmt = 'EEE MMM d') =>
  formatPT(s, fmt) ?? s;
export const formatShortStatusDate = (s: string) => formatPT(s, 'M/d');
export const formatTimeLabel = (t: string | null, compact = false) => {
  const d = t ? DateTime.fromISO(t.trim(), { zone: PT }) : null;
  if (!d?.isValid) return null;
  return compact ? d.toFormat('h:mma').toLowerCase() : d.toFormat('h:mm a');
};
export const formatTimeRangeAny = (
  s: string | null,
  e: string | null,
  compact = false,
) => {
  const [a, b] = [formatTimeLabel(s, compact), formatTimeLabel(e, compact)];
  return a && b ? `${a} - ${b}` : 'Time TBD';
};
export const isTaskOverdue = (d: string, end: string | null = null) =>
  cmpWin(d, end, true);
export const hasTaskWindowStarted = (d: string | null, start: string | null) =>
  cmpWin(d, start, false);
