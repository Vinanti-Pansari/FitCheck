import React, { useEffect } from "react";
import "./Modal.css";
import { trackEvent } from "../../services/analytics";

/**
 * A plain popup any page can reuse.
 *
 * Usage:
 *   <Modal open={open} title="Replace photo" onClose={() => setOpen(false)}>
 *     ...content...
 *   </Modal>
 *
 * It closes on Escape, on a click outside the card, and on the close button.
 */
const Modal = ({ open, title, onClose, children }) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    // Stop the page behind the popup from scrolling
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={() => {
        trackEvent("modal_closed", { method: "backdrop", modal: title });
        onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h2>{title}</h2>

          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
