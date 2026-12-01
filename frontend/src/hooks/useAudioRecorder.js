// Records a voice note in the browser with the microphone (MediaRecorder).
// Returns the recording state, elapsed time, errors and start / stop / reset controls.

import { useCallback, useEffect, useRef, useState } from "react";

// Picks a recording format the browser supports
const pickMimeType = () => {
  const candidates = ["audio/webm", "audio/mp4", "audio/ogg"];
  if (typeof MediaRecorder === "undefined") return "";
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
};

// Turns a microphone error into a message the user can act on
const friendlyError = (err) => {
  if (err.name === "NotAllowedError") {
    return "Microphone access was blocked. Allow it in your browser and try again.";
  }
  if (err.name === "NotFoundError") {
    return "No microphone was found on this device.";
  }
  return "Could not start recording. Please try again.";
};

/**
 * Records audio from the microphone.
 *
 * Usage: const rec = useAudioRecorder({ onFinish: (file) => setAudio(file) });
 *
 * Recording stops on its own at maxSeconds. onFinish receives a File, so the
 * result can be treated like any uploaded audio file.
 */
export const useAudioRecorder = ({ maxSeconds = 120, onFinish } = {}) => {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const cancelledRef = useRef(false);

  const releaseMic = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Never leave the microphone running if the page moves on
  useEffect(() => () => releaseMic(), [releaseMic]);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    stop();
    releaseMic();
    setRecording(false);
    setSeconds(0);
  }, [stop, releaseMic]);

  const start = useCallback(async () => {
    setError("");
    cancelledRef.current = false;
    chunksRef.current = [];

    // Microphones need https, so this is missing on plain http pages
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio here. Upload a file instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        releaseMic();
        setRecording(false);

        if (cancelledRef.current) {
          chunksRef.current = [];
          return;
        }

        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];

        const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const file = new File([blob], `voice-note.${extension}`, { type });

        if (onFinish) onFinish(file);
      };

      recorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = setInterval(() => {
        setSeconds((current) => {
          const next = current + 1;
          if (next >= maxSeconds) stop();
          return next;
        });
      }, 1000);
    } catch (err) {
      releaseMic();
      setError(friendlyError(err));
      setRecording(false);
    }
  }, [maxSeconds, onFinish, releaseMic, stop]);

  return { start, stop, cancel, recording, seconds, error, maxSeconds };
};
