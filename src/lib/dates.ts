/** "9:41 PM" today, "Tuesday" this week, "Mar 4" before that. */
export function formatWhen(ts: number, now = Date.now()) {
  const d = new Date(ts);
  const today = new Date(now);
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const days = (now - ts) / 86_400_000;
  if (days < 6) return d.toLocaleDateString(undefined, { weekday: 'long' });
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'lateNight';

/** 5–11 morning, 12–16 afternoon, 17–21 evening, 22–4 late night. */
export function dayPart(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'lateNight';
}
