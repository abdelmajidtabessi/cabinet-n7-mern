import React from "react";
import { Home, Shirt, Headphones, BookOpen, Sparkles, Package } from "lucide-react";

export const CATEGORY_ICON = {
  Maison: Home,
  Mode: Shirt,
  Tech: Headphones,
  Papeterie: BookOpen,
  Beauté: Sparkles,
};

export function SpecimenIcon({ category, size = 40 }) {
  const Icon = CATEGORY_ICON[category] || Package;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: "1px solid var(--brass)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(180,144,79,0.08)",
      }}
    >
      <Icon size={size * 0.45} color="var(--forest)" strokeWidth={1.5} />
    </div>
  );
}

export function Overlay({ onClose, children }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(34,28,26,0.5)",
        zIndex: 150,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label style={{ display: "block", flex: 1 }}>
      <span style={{ fontSize: 12.5, color: "rgba(34,28,26,0.6)", display: "block", marginBottom: 5 }}>{label}</span>
      {children}
    </label>
  );
}
