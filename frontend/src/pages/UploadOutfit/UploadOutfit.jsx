import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { usePhotoUpload } from "../../hooks/usePhotoUpload";
import { useVoiceUpload } from "../../hooks/useVoiceUpload";
import { saveOutfit } from "../../services/outfitStorage";
import { analyzeOutfit } from "../../services/analysisApi";
import { trackEvent } from "../../services/analytics";
import { StepBar, PhotoStep, VoiceStep, DetailsStep } from "./components";
import "./UploadOutfit.css";

const UploadOutfit = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const photo = usePhotoUpload();
  // The voice note goes in the same Storage folder as the photo
  const voice = useVoiceUpload({ draftId: photo.draftId });

  // 1 = photo (required), 2 = voice note (optional), 3 = details
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Details are kept here so they survive moving between steps
  const [outfitName, setOutfitName] = useState("");
  const [occasion, setOccasion] = useState("Everyday");
  const [aesthetic, setAesthetic] = useState("");

  // Next on the photo step uploads the photo, and moves on only once its URL is ready
  const handleNextFromPhoto = async () => {
    setSaveError(null);
    const url = await photo.uploadPhoto();
    if (url) {
      trackEvent("photo_uploaded", { file_type: photo.selectedFile?.type || "unknown" });
      setStep(2);
    }
  };

  // Next on the voice step uploads the note only if one was added.
  // With no note, it simply moves on.
  const handleNextFromVoice = async () => {
    setSaveError(null);
    if (!voice.audioFile) {
      trackEvent("voice_note_skipped");
      setStep(3);
      return;
    }
    const url = await voice.uploadVoice();
    if (url) {
      trackEvent("voice_note_uploaded");
      setStep(3);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Only the last step saves the outfit
    if (step !== 3 || saving) return;
    if (!photo.photoUrl || !outfitName.trim() || !aesthetic) return;

    if (!user) {
      setSaveError("Please sign in to save an outfit.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    // Analyze first. If the analysis fails, the user stays here and can try again.
    let outfitId;
    try {
      outfitId = await analyzeOutfit({
        imageUrl: photo.photoUrl,
        audioUrl: voice.voiceUrl,
        outfitName: outfitName.trim(),
        occasion,
        category: aesthetic,
      });
    } catch (err) {
      console.error("Analyze outfit error:", err);
      trackEvent("outfit_save_failed", {
        stage: "analysis",
        message: String(err?.code || err?.message || "unknown").slice(0, 100),
      });
      setSaveError(err.message || "Could not analyze the outfit. Please try again.");
      setSaving(false);
      return;
    }

    // Analysis succeeded: open Style Analysis for this outfit right away
    navigate(`/analysis?outfitId=${encodeURIComponent(outfitId)}`);

    // Save the outfit after navigating. A save failure is logged, not shown on the upload page.
    try {
      await saveOutfit({
        userId: user.uid,
        photoUrl: photo.photoUrl,
        voiceUrl: voice.voiceUrl,
        outfitName,
        occasion,
        aesthetic,
        analysisId: outfitId,
      });
      // Only the choices are sent, never the free-text outfit name
      trackEvent("outfit_saved", {
        has_voice_note: Boolean(voice.voiceUrl),
        occasion,
        aesthetic: aesthetic || "none",
      });
    } catch (err) {
      console.error("Save outfit error:", err);
      trackEvent("outfit_save_failed", {
        stage: "saveRecord",
        message: String(err?.code || err?.message || "unknown").slice(0, 100),
      });
    }
  };

  return (
    <div className="upload-page">
      <Sidebar />

      <main className="upload-content">

        <header className="upload-header">
          <h1>Your next great fit.</h1>
          <p>Add a photo, an optional voice note, then the details.</p>
        </header>

        <div className="upload-layout">
          <section className="upload-form-card">
            <StepBar currentStep={step} />

            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <PhotoStep
                  selectedFile={photo.selectedFile}
                  preview={photo.preview}
                  imageSize={photo.imageSize}
                  onSelectFile={photo.selectPhoto}
                  onRemove={photo.removePhoto}
                  onImageLoad={photo.handleImageLoad}
                />
              )}

              {step === 2 && (
                <VoiceStep
                  audioFile={voice.audioFile}
                  audioUrl={voice.audioUrl}
                  isRecording={voice.isRecording}
                  onSelectAudio={voice.selectAudio}
                  onClearAudio={voice.clearAudio}
                  onStartRecording={voice.startRecording}
                  onFinishRecording={voice.finishRecording}
                  onCancelRecording={voice.cancelRecording}
                />
              )}

              {step === 3 && (
                <DetailsStep
                  outfitName={outfitName}
                  onOutfitNameChange={setOutfitName}
                  occasion={occasion}
                  onOccasionChange={setOccasion}
                  aesthetic={aesthetic}
                  onAestheticChange={setAesthetic}
                />
              )}

              <div className="step-actions">
                {step > 1 && (
                  <button type="button" className="step-back-btn" onClick={() => setStep(step - 1)}>
                    ← Back
                  </button>
                )}

                {step === 1 && (
                  <button
                    type="button"
                    className="add-fit-btn"
                    disabled={!photo.selectedFile || photo.preparing || photo.uploading}
                    aria-busy={photo.uploading}
                    onClick={handleNextFromPhoto}
                  >
                    {photo.uploading ? (
                      <>
                        <span className="btn-spinner" aria-hidden="true" />
                        Uploading…
                      </>
                    ) : (
                      "Next →"
                    )}
                  </button>
                )}

                {step === 2 && (
                  <button
                    type="button"
                    className="add-fit-btn"
                    disabled={voice.isRecording || voice.uploading}
                    aria-busy={voice.uploading}
                    onClick={handleNextFromVoice}
                  >
                    {voice.uploading ? (
                      <>
                        <span className="btn-spinner" aria-hidden="true" />
                        Uploading…
                      </>
                    ) : (
                      "Next →"
                    )}
                  </button>
                )}

                {step === 3 && (
                  <button
                    type="submit"
                    className="add-fit-btn"
                    disabled={!photo.photoUrl || !outfitName.trim() || !aesthetic || saving}
                  >
                    {saving ? "Analyzing…" : "Analyze outfit"}
                  </button>
                )}
              </div>
            </form>

            {photo.preparing && <p className="clear-message">Preparing photo…</p>}
            {(photo.uploadError || voice.uploadError || saveError) && (
              <p className="clear-message">{photo.uploadError || voice.uploadError || saveError}</p>
            )}

            <p className="clear-message">
              Photos stay in this open preview and clear when you reload.
            </p>
          </section>

          <aside className="analyzer-card">
            <p className="analyzer-label">AESTHETIC ANALYZER</p>

            <h2>
              A fresh perspective
              <br />
              on your outfit.
            </h2>

            <div className="analyzer-step">
              <span>1</span>
              <div>
                <strong>START WITH VISUAL OR VOICE</strong>
                <p>Upload a clear photo or describe your outfit's fit, texture, and mood using voice notes.</p>
              </div>
            </div>

            <div className="analyzer-step">
              <span>2</span>
              <div>
                <strong>NOTICE WHAT WORKS</strong>
                <p>Explore color harmony, silhouette, proportions, layers, and finishing touches.</p>
              </div>
            </div>

            <div className="analyzer-step">
              <span>3</span>
              <div>
                <strong>MAKE IT YOUR OWN</strong>
                <p>Use AI recommendations to refine subtle details until it feels just right.</p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default UploadOutfit;
