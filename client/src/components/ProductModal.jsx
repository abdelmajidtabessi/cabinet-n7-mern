import React, { useState } from "react";
import { X, Minus, Plus } from "lucide-react";
import { Overlay, SpecimenIcon } from "./Shared.jsx";
import { fmtPrice, accession } from "../api.js";

export default function ProductModal({ product, index, onClose, onAddToCart }) {
  const [qty, setQty] = useState(1);
  const outOfStock = product.stock === 0;
  return (
    <Overlay onClose={onClose}>
      <div className="card" style={{ maxWidth: 520, width: "100%", padding: 32, position: "relative" }}>
        <button className="btn" onClick={onClose} style={{ position: "absolute", top: 16, right: 16 }}>
          <X size={18} />
        </button>
        <span className="mono" style={{ fontSize: 11, color: "var(--brass)" }}>
          {accession(index)} · {product.category.toUpperCase()}
        </span>
        <div style={{ margin: "20px 0" }}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 2, border: "1px solid var(--line)" }} />
          ) : (
            <SpecimenIcon category={product.category} size={72} />
          )}
        </div>
        <h2 className="serif" style={{ fontSize: 26, margin: "0 0 10px" }}>
          {product.name}
        </h2>
        <p style={{ fontSize: 14, color: "rgba(34,28,26,0.7)", lineHeight: 1.6, marginBottom: 20 }}>{product.description}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <span className="mono" style={{ fontSize: 22, fontWeight: 500 }}>
            {fmtPrice(product.price)}
          </span>
          {!outOfStock && (
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 2 }}>
              <button className="btn" onClick={() => setQty(Math.max(1, qty - 1))} style={{ padding: "8px 12px" }}>
                <Minus size={14} />
              </button>
              <span className="mono" style={{ padding: "0 12px", fontSize: 14 }}>
                {qty}
              </span>
              <button className="btn" onClick={() => setQty(Math.min(product.stock, qty + 1))} style={{ padding: "8px 12px" }}>
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>
        <button
          className="btn"
          disabled={outOfStock}
          onClick={() => {
            onAddToCart(product, qty);
            onClose();
          }}
          style={{
            width: "100%",
            padding: "13px",
            background: outOfStock ? "rgba(34,28,26,0.1)" : "var(--forest)",
            color: outOfStock ? "rgba(34,28,26,0.4)" : "#F5F0E4",
            borderRadius: 2,
            fontSize: 14,
          }}
        >
          {outOfStock ? "Épuisé" : "Ajouter au panier"}
        </button>
      </div>
    </Overlay>
  );
}
