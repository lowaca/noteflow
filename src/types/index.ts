export type NoteType = 'text' | 'checklist' | 'image';

export type NoteColor =
  | 'default'
  | 'ivory'
  | 'sand'
  | 'mint'
  | 'sky'
  | 'lavender'
  | 'rose'
  | 'peach'
  | 'slate';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  type: NoteType;
  title: string;
  content: string;
  checklist: ChecklistItem[];
  images: string[];
  color: NoteColor;
  labels: string[];
  pinned: boolean;
  archived: boolean;
  trashed: boolean;
  reminderAt: number | null;
  createdAt: number;
  updatedAt: number;
  userId: string;
}

export type SortOption = 'updated' | 'created' | 'title' | 'color';
export type ViewMode = 'grid' | 'list';
export type Theme = 'light' | 'dark';

export interface FilterState {
  label: string | null;
  color: NoteColor | null;
  type: NoteType | null;
  hasReminder: boolean | null;
  query: string;
}
