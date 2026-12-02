// Daily questions use the service's calendar day, not the browser's timezone.
export function koreanDay(timestamp: string | number | Date): string {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
}

// Keep the question that was already open on the day the rotation first shipped.
const FIRST_ROTATION_DAY_MS = Date.UTC(2026, 11, 2);
const DAY_MS = 86_400_000;

export function rotatingDailyIndex(day: string, count: number): number {
  if (!Number.isSafeInteger(count) || count < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return 0;
  const at = Date.parse(`${day}T00:00:00.000Z`);
  if (!Number.isFinite(at) || new Date(at).toISOString().slice(0, 10) !== day) return 0;
  const elapsedDays = Math.round((at - FIRST_ROTATION_DAY_MS) / DAY_MS);
  return ((elapsedDays % count) + count) % count;
}
