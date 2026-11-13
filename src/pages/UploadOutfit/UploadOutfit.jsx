import React, { useState } from "react";
import Sidebar from "../../components/Sidebar";
import { StepBar, PhotoStep, VoiceStep, DetailsStep } from "./components";
import { useAuth } from "../../context/AuthContext";
import { analyzeOutfit } from "../../services/analyzeOutfit";
import "./UploadOutfit.css";

const UploadOutfit = () => {
  const { user } = useAuth();
  // 1 = photo (required), 2 = voice note (optional), 3 = details
  const [step, setStep] = useState(1);

  // Photo and audio are kept here so they survive moving between steps
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imageSize, setImageSize] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);

  const [outfitName, setOutfitName] = useState("");
  const [occasion, setOccasion] = useState("Everyday");
  const [category, setCategory] = useState("Casual");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedOutfit, setSavedOutfit] = useState(null);

  const handleSelectPhoto = (file) => {
    setSavedOutfit(null);
    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setImageSize(null);
  };

  const handleRemovePhoto = () => {
    setSavedOutfit(null);
    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(null);
    setPreview(null);
    setImageSize(null);
  };

  const handleImageLoad = (event) => {
    setImageSize({
      width: event.target.naturalWidth,
      height: event.target.naturalHeight,
    });
  };

  const handleSelectAudio = (file) => {
    setSavedOutfit(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
  };

  const handleClearAudio = () => {
    setSavedOutfit(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(null);
    setAudioUrl(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Only the last step saves the outfit
    if (step !== 3) return;
    if (!selectedFile || !outfitName.trim() || saving || savedOutfit) return;
    setError("");
    if (selectedFile.size > 5 * 1024 * 1024 || (audioFile && audioFile.size > 25 * 1024 * 1024)) {
      setError("Photos must be at most 5 MiB and voice notes at most 25 MiB.");
      return;
    }
    setSaving(true);
    try {
      const outfit = await analyzeOutfit({ user, image: selectedFile, audio: audioFile, outfitName: outfitName.trim(), occasion, category });
      setSavedOutfit(outfit);
    } catch (requestError) {
      setError(requestError.message || "Could not save your outfit. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="upload-page">
      <Sidebar />

      <main className="upload-content">
        <div className="upload-breadcrumb">
          <span>WORKSPACE</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">NEW ENTRY</span>
        </div>

        <header className="upload-header">
          <h1>Your next great fit.</h1>
          <p>Add a photo, an optional voice note, then the details.</p>
        </header>

        <div className="upload-layout">
          <section className="upload-form-card">
            <StepBar currentStep={step} />

            <form onSubmit={handleSubmit}>
              <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              {step === 1 && (
                <PhotoStep
                  selectedFile={selectedFile}
                  preview={preview}
                  imageSize={imageSize}
                  onSelectFile={handleSelectPhoto}
                  onRemove={handleRemovePhoto}
                  onImageLoad={handleImageLoad}
                />
              )}

              {step === 2 && (
                <VoiceStep
                  audioFile={audioFile}
                  audioUrl={audioUrl}
                  onSelectAudio={handleSelectAudio}
                  onClearAudio={handleClearAudio}
                />
              )}

              {step === 3 && (
                <DetailsStep
                  outfitName={outfitName}
                  onOutfitNameChange={(value) => { setSavedOutfit(null); setOutfitName(value); }}
                  occasion={occasion}
                  category={category}
                  onCategoryChange={setCategory}
                  onOccasionChange={(value) => { setSavedOutfit(null); setOccasion(value); }}
                />
              )}

              <div className="step-actions">
                {step > 1 && (
                  <button type="button" className="step-back-btn" disabled={saving} onClick={() => setStep(step - 1)}>
                    ← Back
                  </button>
                )}

                {step === 1 && (
                  <button
                    type="button"
                    className="add-fit-btn"
                    disabled={!selectedFile}
                    onClick={() => setStep(2)}
                  >
                    Next →
                  </button>
                )}

                {step === 2 && (
                  <button type="button" className="add-fit-btn" onClick={() => setStep(3)}>
                    Next →
                  </button>
                )}

                {step === 3 && (
                  <button
                    type="submit"
                    className="add-fit-btn"
                    disabled={!selectedFile || !outfitName.trim() || saving || Boolean(savedOutfit)}
                  >
                    {saving ? "Analyzing and saving..." : savedOutfit ? "Outfit saved" : "Save outfit"}
                  </button>
                )}
              </div>
              </fieldset>
            </form>
            {error && <p role="alert">{error}</p>}
            {savedOutfit && <p role="status">Outfit saved successfully.</p>}
            <p className="clear-message">
              Your photo is sent to Gemini for analysis. Uploaded voice notes are saved, but not analyzed.
            </p>
          </section>

          <aside className="analyzer-card">
            <p className="analyzer-label">AESTHETIC ANALYZER</p>

            {savedOutfit ? (
              <div aria-live="polite">
                <h2>Your analysis</h2>
                <p>{savedOutfit.analysis.summary}</p>
                <strong>Strengths</strong>
                <ul>{savedOutfit.analysis.strengths.map((item, index) => <li key={index}>{item}</li>)}</ul>
                <strong>Suggestions</strong>
                <ul>{savedOutfit.analysis.suggestions.map((item, index) => <li key={index}>{item}</li>)}</ul>
                <strong>Colors</strong>
                <p>{savedOutfit.analysis.colorPalette.join(", ")}</p>
              </div>
            ) : <>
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
            </>}
          </aside>
        </div>
      </main>
    </div>
  );
};

export default UploadOutfit;
