import { formatDistanceToNow, format, isToday, isTomorrow, isYesterday } from 'date-fns';

export function formatRelative(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

export function formatReminder(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return `Today, ${format(d, 'h:mm a')}`;
  if (isTomorrow(d)) return `Tomorrow, ${format(d, 'h:mm a')}`;
  if (isYesterday(d)) return `Yesterday, ${format(d, 'h:mm a')}`;
  return format(d, 'MMM d, h:mm a');
}

export function formatDate(ts: number): string {
  return format(new Date(ts), 'MMM d, yyyy');
}
