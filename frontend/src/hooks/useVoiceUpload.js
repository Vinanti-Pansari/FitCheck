// Voice step of Upload Outfit: keeps the recorded or chosen audio file,
// plays it back and uploads it to Firebase Storage.

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { uploadOutfitVoice } from '../services/outfitStorage';
import { getUploadErrorMessage } from '../services/apiError';

/**
 * Handles the optional voice note on the second step:
 * choosing it, previewing it, and uploading it to Firebase Storage.
 * The page only renders what this hook returns.
 */
export const useVoiceUpload = ({ draftId }) => {
  const { user } = useAuth();

  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  // True while the recorder is open, so the page can block Next
  const [isRecording, setIsRecording] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  // The download URL, and the file it was made from
  const [voiceUrl, setVoiceUrl] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Keeps a recorded or uploaded audio file and makes a preview link
  const selectAudio = (file) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
    setVoiceUrl(null);
    setUploadedFile(null);
    setUploadError(null);
  };

  // "Record" starts a new recording
  const startRecording = () => setIsRecording(true);

  // "Stop and save" finishes the recording with a file
  const finishRecording = (file) => {
    setIsRecording(false);
    selectAudio(file);
  };

  // "Cancel" closes the recorder without keeping anything
  const cancelRecording = () => setIsRecording(false);

  // Removes the audio and its preview
  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(null);
    setAudioUrl(null);
    setVoiceUrl(null);
    setUploadedFile(null);
    setUploadError(null);
  };

  /**
   * Uploads the recorded or chosen voice note and resolves with its download URL.
   * Resolves with null if the upload failed, and the error is in uploadError.
   * If this exact note was already uploaded, it reuses that URL.
   * Only call this when a voice note exists.
   */
  const uploadVoice = async () => {
    if (!audioFile) return null;
    if (uploadedFile === audioFile && voiceUrl) return voiceUrl;

    if (!user) {
      setUploadError('Please sign in to upload a voice note.');
      return null;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadOutfitVoice({
        userId: user.uid,
        draftId,
        voice: audioFile,
      });
      setVoiceUrl(url);
      setUploadedFile(audioFile);
      return url;
    } catch (err) {
      console.error('Voice upload error:', err);
      setUploadError(getUploadErrorMessage(err, 'The voice note could not be uploaded. Please try again.'));
      return null;
    } finally {
      setUploading(false);
    }
  };

  return {
    audioFile,
    audioUrl,
    isRecording,
    uploading,
    uploadError,
    voiceUrl,
    selectAudio,
    clearAudio,
    startRecording,
    finishRecording,
    cancelRecording,
    uploadVoice,
  };
};

export default useVoiceUpload;
