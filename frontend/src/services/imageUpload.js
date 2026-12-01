// Photos bigger than this are shrunk before upload
const MAX_BYTES = 5 * 1024 * 1024;
// Longest side, in pixels, of a shrunk photo
const MAX_DIMENSION = 2048;

// True for iPhone HEIC / HEIF photos
const isHeic = (file) =>
  /heic|heif/i.test(file.type || '') || /\.(heic|heif)$/i.test(file.name || '');

// Changes the file name's extension to .jpg
const toJpegName = (name) => `${(name || 'photo').replace(/\.[^.]+$/, '')}.jpg`;

// Chrome cannot display iPhone HEIC photos, so convert them to JPEG first.
// The converter is loaded only when a HEIC file is actually chosen.
const convertHeic = async (file) => {
  try {
    const { default: heic2any } = await import('heic2any');
    const result = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
    const blob = Array.isArray(result) ? result[0] : result;
    return new File([blob], toJpegName(file.name), { type: 'image/jpeg' });
  } catch (err) {
    console.error('HEIC conversion failed:', err);
    throw new Error("This iPhone photo couldn't be converted. Try exporting it as JPEG.");
  }
};

// Shrink a photo whose longest side or file size is too large.
// Small photos are returned unchanged.
const shrinkIfNeeded = async (file) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));

  if (scale === 1 && file.size <= MAX_BYTES) {
    bitmap.close?.();
    return file;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Could not resize the photo.'))),
      'image/jpeg',
      0.9
    )
  );
  return new File([blob], toJpegName(file.name), { type: 'image/jpeg' });
};

/**
 * Returns a photo that displays in every browser and fits the upload limit.
 * HEIC files become JPEG, and large photos are shrunk.
 */
export async function prepareImage(file) {
  const converted = isHeic(file) ? await convertHeic(file) : file;
  return shrinkIfNeeded(converted);
}
