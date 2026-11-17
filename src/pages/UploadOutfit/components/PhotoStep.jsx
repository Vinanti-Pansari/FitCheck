import React, { useCallback, useRef, useState } from "react";
import Modal from "../../../components/Modal";
import { UploadCloudIcon, ZoomIcon, TrashIcon } from "../../../assets/svgs";
import { useGooglePhotosPicker } from "../../../hooks/useGooglePhotosPicker";
import { trackEvent } from "../../../services/analytics";

// Shows the file size in MB, e.g. 3984123 -> "3.8 MB"
const formatSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// Records which route the photo came in by (device, drag_drop, google_photos).
// Only the file type is sent, never the image itself.
const trackPhotoSelected = (file, source) => {
  trackEvent("photo_selected", { source, file_type: file?.type || "unknown" });
};

// Step 1: choose or drop one outfit photo (required)
const PhotoStep = ({ selectedFile, preview, imageSize, onSelectFile, onRemove, onImageLoad }) => {
  const fileInputRef = useRef(null);
  // Memoized so the picker hook does not see a new callback on every render
  const handleGooglePhoto = useCallback(
    (file) => {
      trackPhotoSelected(file, "google_photos");
      onSelectFile(file);
    },
    [onSelectFile]
  );
  const picker = useGooglePhotosPicker({ onPhoto: handleGooglePhoto });
  const [replaceOpen, setReplaceOpen] = useState(false);

  const openDevicePicker = () => {
    setReplaceOpen(false);
    fileInputRef.current.click();
  };

  // Called straight from the click, so the browser allows the Google tab
  const openGooglePicker = () => {
    setReplaceOpen(false);
    picker.start();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      trackPhotoSelected(file, "device");
      onSelectFile(file);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      trackPhotoSelected(file, "drag_drop");
      onSelectFile(file);
    }
  };

  const handleZoom = () => {
    trackEvent("photo_zoomed");
    if (preview) window.open(preview, "_blank", "noopener,noreferrer");
  };

  const handleRemove = () => {
    trackEvent("photo_removed");
    onRemove();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
      {preview ? (
        <>
          <div className="photo-card">
            <img
              src={preview}
              alt="Selected outfit"
              className="outfit-preview"
              onLoad={onImageLoad}
            />

            <span className="preview-badge">
              <span className="ready-dot" />
              Preview Active
            </span>

            <button
              type="button"
              className="zoom-btn"
              onClick={handleZoom}
              aria-label="Open photo in new tab"
              title="Open in new tab"
            >
              <ZoomIcon />
            </button>

            <div className="photo-card-footer">
              <div>
                <p className="photo-name">{selectedFile.name}</p>
                <p className="photo-meta">
                  {formatSize(selectedFile.size)}
                  {imageSize && ` · ${imageSize.width}×${imageSize.height}`}
                </p>
              </div>

              <div className="photo-actions">
                <button
                  type="button"
                  className="replace-btn"
                  onClick={() => setReplaceOpen(true)}
                  disabled={picker.busy}
                >
                  <UploadCloudIcon size={16} />
                  Replace
                </button>

                <button type="button" className="remove-btn" onClick={handleRemove}>
                  <TrashIcon />
                  Remove
                </button>
              </div>
            </div>
          </div>

          <p className="photo-hint">
            Photo loaded. Hover over image to Replace, Zoom, or Remove
          </p>
        </>
      ) : (
        <>
          <div className="drop-icon">
            <UploadCloudIcon size={36} />
          </div>

          <h2>Drop your outfit here</h2>

          <p>
            Drag a photo here, or pick one from your device or Google Photos.
            <br />
            JPG, PNG, or WebP · Up to 10 MB
          </p>

          <button
            type="button"
            className="choose-photo-btn"
            onClick={() => setReplaceOpen(true)}
            disabled={picker.busy}
          >
            Choose a photo
          </button>

        </>
      )}

      {picker.busy && (
        <p className="picker-status">
          {picker.status === "connecting" && "Opening Google Photos..."}
          {picker.status === "waiting" && "Pick a photo in the Google tab..."}
          {picker.status === "importing" && "Importing your photo..."}

          <button type="button" className="picker-cancel-btn" onClick={picker.cancel}>
            Cancel
          </button>
        </p>
      )}

      {/* Only shown when the browser blocked the Google tab */}
      {picker.pickerUri && (
        <p className="picker-status">
          <a href={picker.pickerUri} target="_blank" rel="noopener noreferrer">
            Open Google Photos
          </a>
        </p>
      )}

      {picker.error && <p className="picker-error">{picker.error}</p>}

      <Modal
        open={replaceOpen}
        title={preview ? "Replace photo" : "Add a photo"}
        onClose={() => setReplaceOpen(false)}
      >
        <div className="source-choices">
          <button type="button" className="source-choice" onClick={openDevicePicker}>
            <UploadCloudIcon size={20} />
            <span>
              <strong>From this device</strong>
              <small>JPG, PNG, or WebP</small>
            </span>
          </button>

          <button type="button" className="source-choice" onClick={openGooglePicker}>
            <UploadCloudIcon size={20} />
            <span>
              <strong>From Google Photos</strong>
              <small>Pick a photo in your Google account</small>
            </span>
          </button>
        </div>
      </Modal>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        hidden
      />
    </div>
  );
};

export default PhotoStep;
