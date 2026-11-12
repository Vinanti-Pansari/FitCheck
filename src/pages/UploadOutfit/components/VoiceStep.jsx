import React, { useRef, useState } from "react";
import { MicIcon, MusicIcon } from "../../../assets/svgs";

// Decorative bar heights for the voice note waveform
const WAVE_BARS = [6, 12, 20, 10, 26, 16, 8, 22, 14, 30, 18, 10, 24, 12, 16];

// Step 2: optional voice note, recorded or uploaded
const VoiceStep = ({ audioFile, audioUrl, onSelectAudio, onClearAudio }) => {
  const audioInputRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleAudioChange = (event) => {
    const file = event.target.files[0];
    if (file) onSelectAudio(file);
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

  const handleRecordClick = () => {
    alert("Live recording is not connected yet. Please upload an audio file for now.");
  };

  return (
    <div className="voice-section">
      <p className="step-note">Optional. Add a voice note or skip this step.</p>

      <div className="voice-options">
        <div className="voice-card">
          <p className="voice-card-label">OPTION A · LIVE RECORDER</p>

          <button
            type="button"
            className="record-btn"
            onClick={handleRecordClick}
            aria-label="Record voice note"
          >
            <MicIcon size={28} />
          </button>

          <p className="voice-card-text">Tap to record voice notes</p>
          <p className="voice-timer">00:00 / 02:00</p>
        </div>

        <div className="voice-card voice-card-upload">
          <p className="voice-card-label">OPTION B · UPLOAD AUDIO</p>

          <div className="audio-icon">
            <MusicIcon />
          </div>

          <p className="voice-card-text strong">Select Audio File</p>
          <p className="voice-card-hint">MP3, WAV, M4A up to 25MB</p>

          <button
            type="button"
            className="browse-btn"
            onClick={() => audioInputRef.current.click()}
          >
            Browse File
          </button>

          <input
            ref={audioInputRef}
            type="file"
            accept="audio/mpeg, audio/wav, audio/mp4, audio/x-m4a"
            onChange={handleAudioChange}
            hidden
          />
        </div>
      </div>

      {audioUrl && (
        <div className="voice-ready">
          <div className="voice-ready-head">
            <span className="ready-dot" />
            <strong>Voice Note Ready</strong>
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
      )}
    </div>
  );
};

export default VoiceStep;
