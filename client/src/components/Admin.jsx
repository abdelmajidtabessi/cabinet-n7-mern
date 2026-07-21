import React, { useState } from "react";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { Overlay, Field } from "./Shared.jsx";
import { fmtPrice, accession, CATEGORIES, authApi } from "../api.js";

export default function AdminView({ products, orders, onEdit, onDelete, onAddNew }) {
  const lowStockCount = products.filter((p) => p.stock <= 4).length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px 64px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <p className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.1em", marginBottom: 6 }}>
            REGISTRE DU CONSERVATEUR
          </p>
          <h2 className="serif" style={{ fontSize: 26, margin: 0 }}>
            Inventaire et commandes
          </h2>
        </div>
        <button className="btn" onClick={onAddNew} style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 13 }}>
          <PlusCircle size={15} /> Ajouter une pièce
        </button>
      </div>

      <div className="card" style={{ padding: "16px 20px", marginBottom: 20 }}>
        <p className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.08em", marginBottom: 6 }}>
          VISUEL RAPIDE
        </p>
        <p style={{ fontSize: 14, color: "rgba(34,28,26,0.68)", margin: 0 }}>
          Le cabinet suit désormais les pièces à faible stock, les unités disponibles et les dernières commandes en un seul endroit.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        <StatCard label="Pièces au catalogue" value={products.length} />
        <StatCard label="Stock faible ou épuisé" value={lowStockCount} warn={lowStockCount > 0} />
        <StatCard label="Unités disponibles" value={totalUnits} />
        <StatCard label="Commandes enregistrées" value={orders.length} />
      </div>

      <h3 className="serif" style={{ fontSize: 18, marginBottom: 14 }}>
        Catalogue
      </h3>
      {products.length === 0 ? (
        <div className="empty-state">
          <h4 className="serif" style={{ fontSize: 18, marginBottom: 8 }}>
            Aucune pièce enregistrée pour le moment
          </h4>
          <p style={{ margin: "0 0 16px", color: "rgba(34,28,26,0.65)", lineHeight: 1.6 }}>
            Commencez par ajouter une nouvelle pièce au registre pour la voir apparaître dans la boutique.
          </p>
          <button className="btn" onClick={onAddNew} style={{ padding: "10px 16px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2 }}>
            Ajouter une pièce
          </button>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 40, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                <th style={thStyle}>N°</th>
                <th style={thStyle}>Pièce</th>
                <th style={thStyle}>Catégorie</th>
                <th style={thStyle}>Prix</th>
                <th style={thStyle}>Stock</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => (
                <tr key={p.id} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td className="mono" style={tdStyle}>
                    {accession(idx)}
                  </td>
                  <td style={tdStyle}>{p.name}</td>
                  <td style={tdStyle}>{p.category}</td>
                  <td className="mono" style={tdStyle}>
                    {fmtPrice(p.price)}
                  </td>
                  <td className="mono" style={{ ...tdStyle, color: p.stock <= 4 ? "var(--burgundy)" : "inherit" }}>
                    {p.stock}
                  </td>
                  <td style={tdStyle}>
                    <button className="btn" onClick={() => onEdit(p)} style={{ marginRight: 10 }}>
                      <Pencil size={15} />
                    </button>
                    <button className="btn" onClick={() => onDelete(p.id)} style={{ color: "var(--burgundy)" }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 className="serif" style={{ fontSize: 18, marginBottom: 14 }}>
        Commandes récentes
      </h3>
      {orders.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0, color: "rgba(34,28,26,0.65)", lineHeight: 1.6 }}>
            Aucune commande enregistrée pour le moment.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.map((o) => (
            <div key={o.id} className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <p className="mono" style={{ fontSize: 13, margin: "0 0 3px" }}>
                  {o.id}
                </p>
                <p style={{ fontSize: 12.5, color: "rgba(34,28,26,0.55)", margin: 0 }}>
                  {new Date(o.createdAt).toLocaleString("fr-TN")} · {o.items.reduce((s, i) => s + i.qty, 0)} article(s) · {o.shipping?.name || "—"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span className="mono" style={{ fontSize: 12.5, color: "var(--brass)" }}>
                  {o.paymentMethod || "card"}
                </span>
                <span className="mono" style={{ fontSize: 15, fontWeight: 500 }}>
                  {fmtPrice(o.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

const thStyle = { padding: "12px 16px", fontWeight: 500, fontSize: 12, color: "rgba(34,28,26,0.55)" };
const tdStyle = { padding: "12px 16px" };

function StatCard({ label, value, warn }) {
  return (
    <div className="card" style={{ padding: "16px 18px" }}>
      <p style={{ fontSize: 12.5, color: "rgba(34,28,26,0.55)", margin: "0 0 6px" }}>{label}</p>
      <p className="mono" style={{ fontSize: 24, fontWeight: 500, margin: 0, color: warn ? "var(--burgundy)" : "inherit" }}>
        {value}
      </p>
    </div>
  );
}

export function ProductEditModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product);
  const [uploading, setUploading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  async function handleFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await authApi.post("/uploads/image", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm({ ...form, imageUrl: data.url });
    } catch (err) {
      // ignore, user will see no preview
    } finally {
      setUploading(false);
    }
  }
  return (
    <Overlay onClose={onClose}>
      <div className="card" style={{ maxWidth: 460, width: "100%", padding: 28, maxHeight: "85vh", overflowY: "auto" }}>
        <h3 className="serif" style={{ fontSize: 19, marginBottom: 18 }}>
          {product.id ? "Modifier la pièce" : "Nouvelle pièce"}
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Nom">
            <input className="input" value={form.name} onChange={set("name")} />
          </Field>
          <Field label="Catégorie">
            <select className="input" value={form.category} onChange={set("category")}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Prix (TND)">
              <input className="input" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
            </Field>
            <Field label="Stock">
              <input className="input" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className="input" rows={3} value={form.description} onChange={set("description")} style={{ resize: "vertical" }} />
          </Field>
          <Field label="Image (URL)">
            <input className="input" value={form.imageUrl || ""} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
            <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
              <input type="file" accept="image/*" onChange={handleFile} />
              {uploading && <span style={{ fontSize: 13, color: "var(--brass)" }}>Téléversement…</span>}
            </div>
            {form.imageUrl && (
              <div style={{ marginTop: 10 }}>
                <img src={form.imageUrl} alt="preview" style={{ maxWidth: "100%", maxHeight: 160, objectFit: "contain" }} />
              </div>
            )}
          </Field>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
          <button className="btn" onClick={onClose} style={{ flex: 1, padding: "11px", border: "1px solid var(--line)", borderRadius: 2, fontSize: 13.5 }}>
            Annuler
          </button>
          <button className="btn" onClick={() => onSave(form)} style={{ flex: 1, padding: "11px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 13.5 }}>
            Enregistrer
          </button>
        </div>
      </div>
    </Overlay>
  );
}
