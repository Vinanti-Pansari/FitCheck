import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import "./Toast.css";

// One shared toast for the whole app: showToast(message, "success" | "error" | "info")
const ToastContext = createContext(null);

const DURATION_MS = 4000;

const ICONS = { success: "✓", error: "!", info: "i" };

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const hideToast = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, type = "success") => {
    clearTimeout(timerRef.current);
    setToast({ message, type, id: Date.now() });
    timerRef.current = setTimeout(() => setToast(null), DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast && (
        <div
          key={toast.id}
          className={`app-toast app-toast-${toast.type}`}
          role={toast.type === "error" ? "alert" : "status"}
        >
          <span className="app-toast-icon" aria-hidden="true">{ICONS[toast.type] || ICONS.info}</span>
          <p className="app-toast-message">{toast.message}</p>
          <button type="button" className="app-toast-close" onClick={hideToast} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
