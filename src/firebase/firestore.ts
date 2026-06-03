import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  query,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
  setDoc,
} from 'firebase/firestore';
import { db } from './config';
import type { Note, NoteColor, ChecklistItem, NoteType } from '@/types';

const notesCol = (uid: string) => collection(db!, 'users', uid, 'notes');

const fromFirestore = (id: string, data: any): Note => {
  const ts = (k: string) =>
    data[k] instanceof Timestamp ? data[k].toMillis() : (data[k] ?? Date.now());
  return {
    id,
    type: (data.type ?? 'text') as NoteType,
    title: data.title ?? '',
    content: data.content ?? '',
    checklist: (data.checklist ?? []) as ChecklistItem[],
    images: (data.images ?? []) as string[],
    color: (data.color ?? 'default') as NoteColor,
    labels: data.labels ?? [],
    pinned: Boolean(data.pinned),
    archived: Boolean(data.archived),
    trashed: Boolean(data.trashed),
    reminderAt:
      data.reminderAt instanceof Timestamp
        ? data.reminderAt.toMillis()
        : (data.reminderAt ?? null),
    createdAt: ts('createdAt'),
    updatedAt: ts('updatedAt'),
    userId: data.userId ?? '',
  };
};

const toFirestore = (note: Partial<Note>) => {
  const out: any = { ...note };
  if ('createdAt' in out) out.createdAt = serverTimestamp();
  if ('updatedAt' in out) out.updatedAt = serverTimestamp();
  if (out.reminderAt === null || out.reminderAt === undefined) {
    out.reminderAt = null;
  } else {
    out.reminderAt = Timestamp.fromMillis(out.reminderAt);
  }
  delete out.id;
  delete out.userId;
  return out;
};

export function createNote(uid: string, note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) {
  return addDoc(notesCol(uid), toFirestore({ ...note, userId: uid }));
}

export async function upsertNote(uid: string, note: Note) {
  const ref = doc(db!, 'users', uid, 'notes', note.id);
  await setDoc(ref, toFirestore(note), { merge: true });
}

export function updateNote(uid: string, id: string, patch: Partial<Note>) {
  const ref = doc(db!, 'users', uid, 'notes', id);
  return updateDoc(ref, toFirestore(patch));
}

export function deleteNoteForever(uid: string, id: string) {
  return deleteDoc(doc(db!, 'users', uid, 'notes', id));
}

export async function getNote(uid: string, id: string) {
  const snap = await getDoc(doc(db!, 'users', uid, 'notes', id));
  if (!snap.exists()) return null;
  return fromFirestore(snap.id, snap.data());
}

export function observeNotes(
  uid: string,
  onData: (notes: Note[]) => void,
  onError?: (err: Error) => void,
) {
  // No orderBy — we sort client-side in sortNotes(). This avoids requiring
  // a Firestore composite index, which silently fails the query otherwise.
  const q = query(notesCol(uid));
  return onSnapshot(
    q,
    (snap) => {
      const notes = snap.docs.map((d) => fromFirestore(d.id, d.data()));
      onData(notes);
    },
    (err) => {
      console.error('[firestore] observeNotes error:', err);
      onError?.(err);
    },
  );
}

export async function emptyTrash(uid: string, trashedIds: string[]) {
  const batch = writeBatch(db!);
  trashedIds.forEach((id) => {
    batch.delete(doc(db!, 'users', uid, 'notes', id));
  });
  await batch.commit();
}

export async function restoreAll(uid: string, trashedIds: string[]) {
  const batch = writeBatch(db!);
  trashedIds.forEach((id) => {
    batch.update(doc(db!, 'users', uid, 'notes', id), {
      trashed: false,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}
