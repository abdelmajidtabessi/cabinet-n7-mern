import React from "react";
import { Settings, ArrowLeft, ShoppingBag } from "lucide-react";

export default function Header({ cartCount, onCartClick, view, onToggleView }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 32px",
        borderBottom: "1px solid var(--line)",
        background: "var(--parchment)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <span className="serif" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.01em" }}>
          Cabinet N°7
        </span>
        <span className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.08em" }}>
          ATELIER DE CURIOSTÉS TUNISIENNE
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          className="btn"
          onClick={onToggleView}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 14px",
            border: "1px solid var(--line)",
            borderRadius: 2,
            fontSize: 13,
            color: "var(--ink)",
          }}
        >
          {view === "shop" ? <Settings size={15} /> : <ArrowLeft size={15} />}
          {view === "shop" ? "Registre du conservateur" : "Retour à la boutique"}
        </button>
        {view === "shop" && (
          <button
            className="btn"
            onClick={onCartClick}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              background: "var(--forest)",
              color: "#F5F0E4",
              borderRadius: 2,
              fontSize: 13,
            }}
          >
            <ShoppingBag size={16} /> Panier
            {cartCount > 0 && (
              <span
                className="mono"
                style={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  background: "var(--brass)",
                  color: "var(--forest-dark)",
                  borderRadius: "50%",
                  width: 20,
                  height: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
