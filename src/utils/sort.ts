import type { SortOption, Note } from '@/types';

export function sortNotes(notes: Note[], sort: SortOption): Note[] {
  const out = [...notes];
  switch (sort) {
    case 'updated':
      out.sort((a, b) => b.updatedAt - a.updatedAt);
      break;
    case 'created':
      out.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case 'title':
      out.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'color':
      out.sort((a, b) => a.color.localeCompare(b.color));
      break;
  }
  out.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  return out;
}

export function filterNotes(notes: Note[], q: string, label: string | null, color: string | null, type: string | null, hasReminder: boolean | null) {
  let out = notes;
  if (q.trim()) {
    const needle = q.toLowerCase();
    out = out.filter(
      (n) =>
        n.title.toLowerCase().includes(needle) ||
        n.content.toLowerCase().includes(needle) ||
        n.checklist.some((i) => i.text.toLowerCase().includes(needle)) ||
        n.labels.some((l) => l.toLowerCase().includes(needle)),
    );
  }
  if (label) out = out.filter((n) => n.labels.includes(label));
  if (color) out = out.filter((n) => n.color === color);
  if (type) out = out.filter((n) => n.type === type);
  if (hasReminder === true) out = out.filter((n) => n.reminderAt !== null);
  if (hasReminder === false) out = out.filter((n) => n.reminderAt === null);
  return out;
}
