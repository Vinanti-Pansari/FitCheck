import React, { useRef, useState } from "react";
import Modal from "../../../components/Modal";
import VoiceRecorder from "./VoiceRecorder";
import { MicIcon, MusicIcon } from "../../../assets/svgs";

// Decorative bar heights for the voice note waveform
const WAVE_BARS = [6, 12, 20, 10, 26, 16, 8, 22, 14, 30, 18, 10, 24, 12, 16];

// Step 2: optional voice note, recorded or uploaded
const VoiceStep = ({
  audioFile,
  audioUrl,
  isRecording,
  onSelectAudio,
  onClearAudio,
  onStartRecording,
  onFinishRecording,
  onCancelRecording,
}) => {
  const audioInputRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);

  const handleAudioChange = (event) => {
    const file = event.target.files[0];
    if (file) onSelectAudio(file);
  };

  const openFilePicker = () => {
    setSourceOpen(false);
    audioInputRef.current.click();
  };

  const startRecording = () => {
    setSourceOpen(false);
    onStartRecording();
  };

  const handleRecorded = (file) => {
    onFinishRecording(file);
  };

  const handleClear = () => {
    onClearAudio();
    setIsPlaying(false);
    if (audioInputRef.current) audioInputRef.current.value = "";
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  };

  return (
    <div className="voice-section">
      <p className="step-note">Optional. Add a voice note or skip this step.</p>

      {isRecording ? (
        <VoiceRecorder onFinish={handleRecorded} onCancel={onCancelRecording} />
      ) : audioUrl ? (
        <div className="voice-ready">
          <div className="voice-ready-head">
            <span className="ready-dot" />
            <strong>Voice Note Ready</strong>

            <button type="button" className="clear-btn" onClick={() => setSourceOpen(true)}>
              Replace
            </button>

            <button type="button" className="clear-btn" onClick={handleClear}>
              Clear
            </button>
          </div>

          <div className="voice-player">
            <button
              type="button"
              className="play-btn"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? "❚❚" : "▶"}
            </button>

            <div className="waveform" aria-hidden="true">
              {WAVE_BARS.map((height, index) => (
                <span key={index} style={{ height }} />
              ))}
            </div>

            <span className="voice-file-name">{audioFile.name}</span>
          </div>

          <audio
            ref={audioRef}
            src={audioUrl}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
      ) : (
        <div className="voice-empty">
          <div className="voice-empty-icon">
            <MicIcon size={28} />
          </div>

          <h2>Say what you are going for</h2>

          <p>
            Describe the fit, texture, and mood in your own words.
            <br />
            MP3, WAV, or M4A · Up to 25 MB
          </p>

          <button
            type="button"
            className="choose-photo-btn"
            onClick={() => setSourceOpen(true)}
          >
            Add a voice note
          </button>
        </div>
      )}

      <Modal
        open={sourceOpen}
        title={audioUrl ? "Replace voice note" : "Add a voice note"}
        onClose={() => setSourceOpen(false)}
      >
        <div className="source-choices">
          <button type="button" className="source-choice" onClick={startRecording}>
            <MicIcon size={20} />
            <span>
              <strong>Record now</strong>
              <small>Up to 2 minutes</small>
            </span>
          </button>

          <button type="button" className="source-choice" onClick={openFilePicker}>
            <MusicIcon />
            <span>
              <strong>Upload an audio file</strong>
              <small>MP3, WAV, or M4A up to 25 MB</small>
            </span>
          </button>
        </div>
      </Modal>

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mpeg, audio/wav, audio/mp4, audio/x-m4a"
        onChange={handleAudioChange}
        hidden
      />
    </div>
  );
};

export default VoiceStep;
