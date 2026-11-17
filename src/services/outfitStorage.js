import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';

// Work out a file extension from the file name, falling back to its MIME type
const extensionFor = (file, fallback) => {
  if (file.name && file.name.includes('.')) {
    return file.name.split('.').pop().toLowerCase();
  }
  const fromType = file.type && file.type.split('/')[1]?.split(';')[0];
  return fromType || fallback;
};

// Uploads one file to Firebase Storage and returns its download URL
const uploadFile = async (path, file) => {
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file, file.type ? { contentType: file.type } : undefined);
  return getDownloadURL(fileRef);
};

const assertConfigured = () => {
  if (!db || !storage) {
    const err = new Error('Firebase is not configured. Add the REACT_APP_FIREBASE_* values to .env and restart the app.');
    err.code = 'config/missing';
    throw err;
  }
};

// Every outfit draft gets its own folder, so the photo and voice note stay together
export const outfitFolder = (userId, draftId) => `outfits/${userId}/${draftId}`;

/**
 * Uploads the outfit photo and returns its download URL.
 * Called when the user presses Next on the photo step.
 */
export async function uploadOutfitPhoto({ userId, draftId, photo }) {
  assertConfigured();
  return uploadFile(
    `${outfitFolder(userId, draftId)}/photo.${extensionFor(photo, 'jpg')}`,
    photo
  );
}

/**
 * Uploads the voice note and returns its download URL.
 * Called when the user presses Next on the voice step, only if a note was added.
 */
export async function uploadOutfitVoice({ userId, draftId, voice }) {
  assertConfigured();
  return uploadFile(
    `${outfitFolder(userId, draftId)}/voice.${extensionFor(voice, 'webm')}`,
    voice
  );
}

/**
 * Saves the outfit document. Both URLs come from the upload steps above,
 * so this only writes text and links to Firestore.
 */
export async function saveOutfit({ userId, photoUrl, voiceUrl, outfitName, occasion, aesthetic, analysisId }) {
  assertConfigured();

  const outfitRef = await addDoc(collection(db, 'outfits'), {
    userId,
    outfitName: outfitName.trim(),
    occasion,
    aesthetic: aesthetic || null,
    photoUrl,
    voiceUrl: voiceUrl || null,
    analysisId: analysisId || null,
    createdAt: serverTimestamp(),
  });

  return outfitRef.id;
}
