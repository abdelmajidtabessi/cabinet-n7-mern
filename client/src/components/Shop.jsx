import React from "react";
import { ChevronRight, AlertTriangle, Search, Sparkles } from "lucide-react";
import { SpecimenIcon } from "./Shared.jsx";
import { fmtPrice, accession, CATEGORIES } from "../api.js";

export default function Shop({ products, allProducts, categoryFilter, setCategoryFilter, searchQuery, setSearchQuery, onSelectProduct, onAddToCart, page, setPage, hasMore, total }) {
  const featured = allProducts[0];
  const totalStock = allProducts.reduce((sum, product) => sum + product.stock, 0);
  const categories = new Set(allProducts.map((product) => product.category)).size;
  const hasSearch = searchQuery.trim().length > 0;
  const resultsLabel = products.length === 1 ? "1 pièce trouvée" : `${products.length} pièces trouvées`;

  return (
    <main>
      <section style={{ padding: "56px 32px 40px", borderBottom: "1px solid var(--line)" }}>
        <div className="hero-grid" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 48, alignItems: "center" }}>
          <div>
            <p className="mono" style={{ fontSize: 12, color: "var(--brass)", letterSpacing: "0.12em", marginBottom: 14 }}>
              SÉLECTION TUNISIENNE
            </p>
            <h1 className="serif hero-title" style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.08, margin: "0 0 18px" }}>
              Des objets tunisiens,<br />réunis pour être vécus.
            </h1>
            <p style={{ fontSize: 15, color: "rgba(34,28,26,0.72)", lineHeight: 1.65, maxWidth: 440 }}>
              Chaque pièce du cabinet porte un numéro d'inventaire et une histoire. Une sélection tunisienne de maison,
              mode, papeterie et technologie, pensée pour durer.
            </p>

            <div className="card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", marginTop: 22 }}>
              <Search size={16} color="var(--forest)" />
              <input
                className="search-input"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Rechercher une pièce, une catégorie..."
              />
              {searchQuery && (
                <button className="btn" onClick={() => setSearchQuery("")} style={{ color: "var(--burgundy)", fontSize: 13 }}>
                  Effacer
                </button>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
              <div className="stat-chip">{allProducts.length} pièces</div>
              <div className="stat-chip">{totalStock} unités en stock</div>
              <div className="stat-chip">{categories} catégories</div>
            </div>
          </div>

          {featured && (
            <div className="card hero-panel" style={{ padding: 28, position: "relative" }}>
              <span className="mono" style={{ position: "absolute", top: 16, right: 20, fontSize: 11, color: "var(--brass)" }}>
                {accession(0)}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <Sparkles size={16} color="var(--brass)" />
                <span className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.08em" }}>
                  PIÈCE EN VEDETTE
                </span>
              </div>
              <SpecimenIcon category={featured.category} size={56} />
              <h3 className="serif" style={{ fontSize: 20, margin: "18px 0 6px" }}>
                {featured.name}
              </h3>
              <p style={{ fontSize: 13, color: "rgba(34,28,26,0.65)", lineHeight: 1.5, marginBottom: 16 }}>{featured.description}</p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="mono" style={{ fontSize: 17, fontWeight: 500 }}>
                  {fmtPrice(featured.price)}
                </span>
                <button
                  className="btn"
                  onClick={() => onSelectProduct(featured)}
                  style={{ border: "1px solid var(--forest)", color: "var(--forest)", padding: "8px 14px", borderRadius: 2, fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}
                >
                  Découvrir <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: "28px 32px 64px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.1em", marginBottom: 6 }}>
                CATALOGUE
              </p>
              <h2 className="serif" style={{ fontSize: 24, margin: 0 }}>
                {hasSearch ? "Résultats de recherche" : "Éclairez votre intérieur"}
              </h2>
            </div>
            <span className="mono" style={{ fontSize: 12.5, color: "rgba(34,28,26,0.6)" }}>
              {resultsLabel}
            </span>
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
            {[
              "Tout",
              ...CATEGORIES,
            ].map((cat) => (
              <button key={cat} className={"btn chip" + (categoryFilter === cat ? " active" : "")} onClick={() => setCategoryFilter(cat)}>
                {cat}
              </button>
            ))}
          </div>

          {products.length === 0 ? (
            <div className="empty-state">
              <h3 className="serif" style={{ fontSize: 20, marginBottom: 8 }}>
                {hasSearch ? "Aucune pièce ne correspond à la recherche" : "Le catalogue est encore en préparation"}
              </h3>
              <p style={{ margin: "0 0 16px", color: "rgba(34,28,26,0.65)", lineHeight: 1.6 }}>
                {hasSearch
                  ? "Essayez un autre terme ou retournez à l’ensemble du catalogue."
                  : "Les pièces les plus remarquables seront bientôt visibles ici."}
              </p>
              <button
                className="btn"
                onClick={() => {
                  setCategoryFilter("Tout");
                  setSearchQuery("");
                }}
                style={{ padding: "10px 16px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2 }}
              >
                Voir tout le catalogue
              </button>
            </div>
          ) : (
            <div className="product-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
              {products.map((p) => {
                const idx = allProducts.findIndex((a) => a.id === p.id);
                return <ProductCard key={p.id} product={p} idx={idx} onSelect={() => onSelectProduct(p)} onAdd={() => onAddToCart(p, 1)} />;
              })}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20, gap: 8 }}>
            <button className="btn" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
              Précédent
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
              <span className="mono">Page {page}</span>
              <span style={{ color: 'rgba(34,28,26,0.5)' }}>·</span>
              <span className="mono">{total} pièces</span>
            </div>
            <button className="btn" onClick={() => setPage(page + 1)} disabled={!hasMore}>
              Suivant
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function ProductCard({ product, idx, onSelect, onAdd }) {
  const lowStock = product.stock > 0 && product.stock <= 4;
  const outOfStock = product.stock === 0;
  return (
    <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <button onClick={onSelect} className="btn" style={{ padding: 0 }}>
          <SpecimenIcon category={product.category} />
        </button>
        <span className="mono" style={{ fontSize: 10, color: "rgba(34,28,26,0.4)" }}>
          {accession(idx)}
        </span>
      </div>
      <button onClick={onSelect} className="btn" style={{ padding: 0, textAlign: "left" }}>
        <h4 className="serif" style={{ fontSize: 15.5, fontWeight: 500, margin: "0 0 4px", lineHeight: 1.3 }}>
          {product.name}
        </h4>
        <p className="mono" style={{ fontSize: 10.5, color: "var(--brass)", letterSpacing: "0.06em", margin: 0 }}>
          {product.category.toUpperCase()}
        </p>
      </button>
      <p style={{ fontSize: 12.5, color: "rgba(34,28,26,0.62)", lineHeight: 1.5, margin: 0 }}>{product.description}</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
        <span className="mono" style={{ fontSize: 15, fontWeight: 500 }}>
          {fmtPrice(product.price)}
        </span>
        <button
          className="btn"
          disabled={outOfStock}
          onClick={onAdd}
          style={{
            padding: "7px 12px",
            background: outOfStock ? "rgba(34,28,26,0.08)" : "var(--forest)",
            color: outOfStock ? "rgba(34,28,26,0.4)" : "#F5F0E4",
            borderRadius: 2,
            fontSize: 12.5,
          }}
        >
          {outOfStock ? "Épuisé" : "Ajouter"}
        </button>
      </div>
      {(lowStock || outOfStock) && (
        <p className="mono" style={{ fontSize: 10.5, color: "var(--burgundy)", display: "flex", alignItems: "center", gap: 4, margin: 0 }}>
          <AlertTriangle size={11} /> {outOfStock ? "Rupture de stock" : `Il ne reste que ${product.stock}`}
        </p>
      )}
    </div>
  );
}
