import React, { useEffect, useRef } from "react";
import { MicIcon } from "../../../assets/svgs";
import { useAudioRecorder } from "../../../hooks/useAudioRecorder";
import { trackEvent } from "../../../services/analytics";

// 95 -> "01:35"
const formatTime = (totalSeconds) => {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

// The live recorder. It starts as soon as it appears, because the user
// has already chosen "Record now".
const VoiceRecorder = ({ maxSeconds = 120, onFinish, onCancel }) => {
  const recorder = useAudioRecorder({ maxSeconds, onFinish });
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("voice_recording_started");
    recorder.start();
  }, [recorder]);

  return (
    <div className="voice-recorder">
      <div className={`recorder-dot ${recorder.recording ? "live" : ""}`}>
        <MicIcon size={28} />
      </div>

      <p className="recorder-state">
        {recorder.recording ? "Recording..." : "Getting your microphone ready..."}
      </p>

      <p className="recorder-timer">
        {formatTime(recorder.seconds)} / {formatTime(maxSeconds)}
      </p>

      {recorder.error && <p className="picker-error">{recorder.error}</p>}

      <div className="recorder-actions">
        <button
          type="button"
          className="choose-photo-btn"
          onClick={() => {
            trackEvent("voice_recording_stopped", { seconds: recorder.seconds });
            recorder.stop();
          }}
          disabled={!recorder.recording}
        >
          Stop and save
        </button>

        <button
          type="button"
          className="picker-cancel-btn"
          onClick={() => {
            trackEvent("voice_recording_cancelled");
            recorder.cancel();
            onCancel();
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default VoiceRecorder;
