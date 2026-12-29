import React, { useContext, useEffect, useRef, useState } from "react";
import { CartContext } from "../pages/_CartContext";

const THEME_OPTIONS = [
  {
    id: "light",
    label: "Aurora Light",
    icon: "☀️",
    swatches: ["#7557E8", "#24B8CF", "#FF719A"],
  },
  {
    id: "dark",
    label: "Aurora Dark",
    icon: "🌙",
    swatches: ["#111122", "#927AFF", "#27D5D0"],
  },
  {
    id: "sunset",
    label: "Sunset Coral",
    icon: "🌅",
    swatches: ["#F95738", "#FF9F1C", "#E63973"],
  },
  {
    id: "ocean",
    label: "Ocean Breeze",
    icon: "🌊",
    swatches: ["#0284C7", "#06B6D4", "#10B981"],
  },
  {
    id: "emerald",
    label: "Neon Forest",
    icon: "🌿",
    swatches: ["#071A16", "#2EE6A8", "#FFD166"],
  },
];

const ThemeSwitcher = () => {
  const { theme, setTheme } = useContext(CartContext);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const current =
    THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className="theme-switcher-wrap" ref={ref}>
      <button
        type="button"
        className="theme-toggle-btn theme-picker-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-label="Choose color theme"
        aria-expanded={open}
        title={`Theme: ${current.label}`}
      >
        <span>{current.icon}</span>
        <span className="theme-dot-preview">
          {current.swatches.slice(0, 2).map((hex) => (
            <i key={hex} style={{ background: hex }} />
          ))}
        </span>
      </button>

      {open && (
        <div className="theme-popover" role="menu" aria-label="Color modes">
          <span className="search-dd-title">Choose Color Mode</span>
          {THEME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              className={`theme-option-row ${theme === opt.id ? "active" : ""}`}
              onClick={() => {
                setTheme(opt.id);
                setOpen(false);
              }}
            >
              <span className="theme-opt-left">
                <span>{opt.icon}</span>
                <strong>{opt.label}</strong>
              </span>
              <span className="theme-opt-swatches">
                {opt.swatches.map((hex) => (
                  <i key={hex} style={{ background: hex }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
