import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
import type { SheffieldOrRotherham, StudentStory } from '../types/booking';

const COLLECTION = 'studentStories';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function fetchStudentStories(): Promise<StudentStory[]> {
  try {
    const q = query(
      collection(db, COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(24)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentName: String(data.studentName || ''),
        location: (data.location === 'Rotherham'
          ? 'Rotherham'
          : 'Sheffield') as SheffieldOrRotherham,
        passResult: String(data.passResult || ''),
        comment: String(data.comment || ''),
        rating: Number(data.rating || 5),
        photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
        createdByUid: String(data.createdByUid || ''),
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

async function compressImageToJpegBlob(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const maxEdge = 960;
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), 'image/jpeg', 0.84)
    );
    return blob || file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadStudentPhotoFile(file: File): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first.');
  }

  const idToken = await user.getIdToken();
  const compressed = await compressImageToJpegBlob(file);
  const contentType =
    compressed.type === 'image/png' || compressed.type === 'image/webp'
      ? compressed.type
      : 'image/jpeg';

  const res = await fetch('/api/student-photos', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': contentType,
    },
    body: compressed,
  });

  if (!res.ok) {
    const errPayload = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errPayload.error || 'Could not upload student photo.');
  }

  const payload = (await res.json()) as { url: string };
  return payload.url;
}

export interface CreateStudentStoryInput {
  studentName: string;
  location: SheffieldOrRotherham;
  passResult: string;
  comment: string;
  rating: number;
  photoUrl?: string;
}

export async function createStudentStory(
  input: CreateStudentStoryInput
): Promise<StudentStory> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with your instructor Google account.');
  }

  const storyId = `story_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const safeRating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const cleanPhoto = (input.photoUrl || '').trim().slice(0, 500);

  const payload: Record<string, unknown> = {
    studentName: input.studentName.trim().slice(0, 80),
    location: input.location === 'Rotherham' ? 'Rotherham' : 'Sheffield',
    passResult: input.passResult.trim().slice(0, 80),
    comment: input.comment.trim().slice(0, 500),
    rating: safeRating,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanPhoto) {
    payload.photoUrl = cleanPhoto;
  }

  try {
    await setDoc(doc(db, COLLECTION, storyId), payload);
    return {
      id: storyId,
      studentName: String(payload.studentName),
      location: payload.location as SheffieldOrRotherham,
      passResult: String(payload.passResult),
      comment: String(payload.comment),
      rating: safeRating,
      photoUrl: cleanPhoto || undefined,
      createdByUid: uid,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTION}/${storyId}`);
  }
}

export async function deleteStudentStory(story: StudentStory): Promise<void> {
  const path = `${COLLECTION}/${story.id}`;
  try {
    await deleteDoc(doc(db, COLLECTION, story.id));

    if (story.photoUrl?.startsWith('/uploads/stories/') && auth.currentUser) {
      const filename = story.photoUrl.split('/').pop();
      if (filename) {
        const idToken = await auth.currentUser.getIdToken();
        await fetch(`/api/student-photos/${encodeURIComponent(filename)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        }).catch(() => {});
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
