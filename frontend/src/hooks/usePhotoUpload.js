// Photo step of Upload Outfit: checks the chosen photo, shrinks or converts it,
// shows a preview and uploads it to Firebase Storage.

import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { prepareImage } from '../services/imageUpload';
import { uploadOutfitPhoto } from '../services/outfitStorage';
import { getUploadErrorMessage } from '../services/apiError';

/**
 * Handles the outfit photo on the first step:
 * choosing it, previewing it, and uploading it to Firebase Storage.
 * The page only renders what this hook returns.
 */
export const usePhotoUpload = () => {
  const { user } = useAuth();

  // Each time the page opens, the photo gets a new folder in Storage
  const draftIdRef = useRef(String(Date.now()));

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imageSize, setImageSize] = useState(null);
  const [preparing, setPreparing] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  // The download URL, and the file it was made from
  const [photoUrl, setPhotoUrl] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Converts HEIC and shrinks large photos, then shows the preview
  const selectPhoto = async (file) => {
    setPreparing(true);
    setUploadError(null);
    try {
      const prepared = await prepareImage(file);
      if (preview) URL.revokeObjectURL(preview);
      setSelectedFile(prepared);
      setPreview(URL.createObjectURL(prepared));
      setImageSize(null);
      setPhotoUrl(null);
      setUploadedFile(null);
    } catch (err) {
      setUploadError(err.message || "This photo couldn't be used. Try a JPEG or PNG instead.");
    } finally {
      setPreparing(false);
    }
  };

  // Removes the chosen photo and its preview
  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(null);
    setPreview(null);
    setImageSize(null);
    setPhotoUrl(null);
    setUploadedFile(null);
  };

  // Saves the photo's width and height once the preview has loaded
  const handleImageLoad = (event) => {
    setImageSize({
      width: event.target.naturalWidth,
      height: event.target.naturalHeight,
    });
  };

  /**
   * Uploads the selected photo and resolves with its Firebase download URL.
   * Resolves with null if the upload failed, and the error is in uploadError.
   * If this exact photo was already uploaded, it reuses that URL.
   */
  const uploadPhoto = async () => {
    if (!selectedFile) return null;
    if (uploadedFile === selectedFile && photoUrl) return photoUrl;

    if (!user) {
      setUploadError('Please sign in to upload a photo.');
      return null;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadOutfitPhoto({
        userId: user.uid,
        draftId: draftIdRef.current,
        photo: selectedFile,
      });
      setPhotoUrl(url);
      setUploadedFile(selectedFile);
      return url;
    } catch (err) {
      console.error('Photo upload error:', err);
      setUploadError(getUploadErrorMessage(err, 'The photo could not be uploaded. Please try again.'));
      return null;
    } finally {
      setUploading(false);
    }
  };

  return {
    selectedFile,
    preview,
    imageSize,
    preparing,
    uploading,
    uploadError,
    photoUrl,
    draftId: draftIdRef.current,
    selectPhoto,
    removePhoto,
    handleImageLoad,
    uploadPhoto,
    clearUploadError: () => setUploadError(null),
  };
};

export default usePhotoUpload;
