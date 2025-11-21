import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function Popup({ open, onClose, children, titre }) {
  const [container] = useState(() => document.createElement("div"));
  const [visible, setVisible] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    document.body.appendChild(container);
    return () => document.body.removeChild(container);
  }, [container]);

  // ouverture
  useEffect(() => {
    if (open) {
      setVisible(true);
      setClosing(false);
    } else if (visible) {
      // lance fermeture animée
      setClosing(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setClosing(false);
      }, 200); // durée = durée animation
      return () => clearTimeout(timer);
    }
  }, [open]);

  if (!visible) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.7)]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose(); // ferme uniquement si clic sur overlay
        }
      }}
    >
      {/* wrapper animé */}
      <div className={closing ? "animate-popupOut" : "animate-popupIn"}>
        <div
          className="bg-white rounded-lg shadow-lg max-w-full max-h-[90vh] p-4 overflow-auto"
          style={{ width: "auto", minWidth: "300px" }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4 sticky top-0 ">
            <h2 className="text-lg font-bold">{titre}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 font-bold text-xl"
            >
              &times;
            </button>
          </div>

          {/* Contenu */}
          <div className="text-center">{children}</div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes popupIn {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes popupOut {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.95); }
        }
        .animate-popupIn { animation: popupIn 0.2s forwards; }
        .animate-popupOut { animation: popupOut 0.2s forwards; }
      `}</style>
    </div>,
    container
  );
}
