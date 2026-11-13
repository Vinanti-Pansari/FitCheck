import React, { useRef } from "react";
import { UploadCloudIcon, ZoomIcon, TrashIcon } from "../../../assets/svgs";

// Shows the file size in MB, e.g. 3984123 -> "3.8 MB"
const formatSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// Step 1: choose or drop one outfit photo (required)
const PhotoStep = ({ selectedFile, preview, imageSize, onSelectFile, onRemove, onImageLoad }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) onSelectFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) onSelectFile(file);
  };

  const handleZoom = () => {
    if (preview) window.open(preview, "_blank", "noopener,noreferrer");
  };

  const handleRemove = () => {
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
                  onClick={() => fileInputRef.current.click()}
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
            Drag a photo here, or choose one from your device.
            <br />
            JPG, PNG, or WebP · Up to 5 MiB
          </p>

          <button
            type="button"
            className="choose-photo-btn"
            onClick={() => fileInputRef.current.click()}
          >
            Choose a photo
          </button>
        </>
      )}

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
