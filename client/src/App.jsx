import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { api, authApi } from "./api.js";
import { getStoredAuth, setStoredAuth, clearStoredAuth } from "./authState.js";
import Header from "./components/Header.jsx";
import Shop from "./components/Shop.jsx";
import ProductModal from "./components/ProductModal.jsx";
import CartDrawer from "./components/Cart.jsx";
import AdminView, { ProductEditModal } from "./components/Admin.jsx";
import AuthView from "./components/Auth.jsx";

const CART_STORAGE_KEY = "cabinet-n7-cart";

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });
  const [view, setView] = useState("shop");
  const [categoryFilter, setCategoryFilter] = useState("Tout");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [shipping, setShipping] = useState({ name: "", address: "", city: "", zip: "", email: "" });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardInfo, setCardInfo] = useState({ number: "", expiry: "", cvc: "" });
  const [processing, setProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState(null);
  const [authProcessing, setAuthProcessing] = useState(false);

  const loadProducts = useCallback(async (opts = {}) => {
    const params = {
      search: opts.search ?? searchQuery,
      category: opts.category ?? categoryFilter,
      page: opts.page ?? page,
      limit: opts.limit ?? limit,
    };
    const { data } = await api.get("/products", { params });
    const nextProducts = Array.isArray(data) ? data : data.products || [];
    setProducts(nextProducts);
    setTotal(data.total || 0);
    setHasMore(Boolean(data.hasMore));
  }, [searchQuery, categoryFilter, page, limit]);

  const user = auth?.user;

  const loadOrders = useCallback(async () => {
    if (user?.role !== "admin") {
      setOrders([]);
      return;
    }

    try {
      const { data } = await authApi.get("/orders");
      setOrders(data);
    } catch {
      setOrders([]);
    }
  }, [user]);

  useEffect(() => {
    (async () => {
      try {
        await loadProducts();
        await loadOrders();
      } catch (err) {
        setLoadError("Impossible de contacter l'API. Vérifiez que le serveur tourne sur " + (import.meta.env.VITE_API_URL || "http://localhost:5000/api"));
      } finally {
        setLoading(false);
      }
    })();
  }, [loadProducts, loadOrders]);

  useEffect(() => {
    if (!auth?.token) return;
    (async () => {
      try {
        const { data } = await authApi.get("/auth/me");
        if (data?.user) {
          const nextAuth = { token: auth.token, user: data.user };
          setAuth(nextAuth);
          setStoredAuth(nextAuth);
        } else {
          clearStoredAuth();
          setAuth(null);
        }
      } catch {
        clearStoredAuth();
        setAuth(null);
      }
    })();
  }, [auth?.token]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, categoryFilter]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filtered = products;

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        return product ? { ...product, qty } : null;
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.qty * i.price, 0);
  const shippingCost = cartTotal > 0 && cartTotal < 120 ? 18 : 0;
  const grandTotal = cartTotal + shippingCost;

  async function login(credentials) {
    setAuthError(null);
    setAuthProcessing(true);
    try {
      const { data } = await api.post("/auth/login", credentials);
      const authState = { token: data.token, user: data.user };
      setStoredAuth(authState);
      setAuth(authState);
      setAuthMode("login");
      setView(data.user.role === "admin" ? "admin" : "shop");
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.error || "Connexion impossible.");
      return false;
    } finally {
      setAuthProcessing(false);
    }
  }

  async function signup(credentials) {
    setAuthError(null);
    setAuthProcessing(true);
    try {
      const { data } = await api.post("/auth/signup", credentials);
      const authState = { token: data.token, user: data.user };
      setStoredAuth(authState);
      setAuth(authState);
      setAuthMode("login");
      setView("shop");
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.error || "Inscription impossible.");
      return false;
    } finally {
      setAuthProcessing(false);
    }
  }

  function logout() {
    clearStoredAuth();
    setAuth(null);
    setAuthError(null);
    setAuthProcessing(false);
    if (view === "admin") {
      setView("shop");
    }
  }

  function addToCart(product, qty = 1) {
    const currentQty = cart[product.id] || 0;
    if (currentQty + qty > product.stock) {
      showToast("Stock insuffisant pour cette quantité");
      return;
    }
    setCart({ ...cart, [product.id]: currentQty + qty });
    showToast(product.name + " ajouté au panier");
  }

  function setQty(id, qty) {
    const product = products.find((p) => p.id === id);
    if (qty <= 0) {
      const next = { ...cart };
      delete next[id];
      setCart(next);
      return;
    }
    if (product && qty > product.stock) qty = product.stock;
    setCart({ ...cart, [id]: qty });
  }

  function removeFromCart(id) {
    const next = { ...cart };
    delete next[id];
    setCart(next);
  }

  async function placeOrder() {
    setProcessing(true);
    setCheckoutError(null);
    try {
      const payload = {
        items: cartItems.map((i) => ({ productId: i.id, qty: i.qty })),
        shipping,
        paymentMethod,
      };
      // Le montant et le stock sont recalculés côté serveur ; ce délai simule
      // simplement le temps de traitement d'un prestataire de paiement.
      await new Promise((r) => setTimeout(r, 900));
      await api.post("/orders", payload);
      await loadProducts();
      await loadOrders();
      setCart({});
      setCheckoutStep("confirmation");
    } catch (err) {
      setCheckoutError(err.response?.data?.error || "La commande n'a pas pu être finalisée.");
    } finally {
      setProcessing(false);
    }
  }

  async function saveProduct(product) {
    try {
      if (product.id) {
        await authApi.put(`/products/${product.id}`, product);
      } else {
        await authApi.post("/products", product);
      }
      await loadProducts();
      setEditingProduct(null);
      showToast("Pièce enregistrée dans le registre");
    } catch (err) {
      showToast(err.response?.data?.error || "Opération non autorisée.");
    }
  }

  async function deleteProduct(id) {
    try {
      await authApi.delete(`/products/${id}`);
      await loadProducts();
      showToast("Pièce retirée du catalogue");
    } catch (err) {
      showToast(err.response?.data?.error || "Opération non autorisée.");
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
        <Loader2 size={20} className="spin" style={{ marginRight: 10 }} /> Ouverture du cabinet…
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 40, textAlign: "center" }}>
        <p style={{ fontSize: 14, color: "var(--burgundy)", maxWidth: 420 }}>{loadError}</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      {toast && (
        <div style={{ position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)", zIndex: 200, background: "var(--forest)", color: "#F5F0E4", padding: "10px 20px", borderRadius: 2, fontSize: 13, boxShadow: "0 6px 18px rgba(0,0,0,0.18)" }}>
          {toast}
        </div>
      )}

      <Header cartCount={cartCount} onCartClick={() => setCartOpen(true)} view={view} onToggleView={() => setView(view === "shop" ? "admin" : "shop")} />

      {view === "admin" && user?.role !== "admin" ? (
        <AuthView
          user={user}
          mode={authMode}
          onLogin={login}
          onSignup={signup}
          onLogout={logout}
          onSwitchMode={() => {
            setAuthMode((prev) => (prev === "login" ? "signup" : "login"));
            setAuthError(null);
          }}
          error={authError}
          processing={authProcessing}
        />
      ) : view === "shop" ? (
        <Shop
          products={filtered}
          allProducts={products}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSelectProduct={setSelectedProduct}
          onAddToCart={addToCart}
          page={page}
          setPage={setPage}
          hasMore={hasMore}
          total={total}
        />
      ) : (
        <AdminView
          products={products}
          orders={orders}
          onEdit={setEditingProduct}
          onDelete={deleteProduct}
          onAddNew={() => setEditingProduct({ id: null, name: "", category: "Maison", price: 0, stock: 0, description: "", imageUrl: "" })}
        />
      )}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          index={products.findIndex((p) => p.id === selectedProduct.id)}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {editingProduct && <ProductEditModal product={editingProduct} onClose={() => setEditingProduct(null)} onSave={saveProduct} />}

      {cartOpen && (
        <CartDrawer
          items={cartItems}
          total={cartTotal}
          shippingCost={shippingCost}
          grandTotal={grandTotal}
          onClose={() => {
            setCartOpen(false);
            setCheckoutStep(null);
            setCheckoutError(null);
          }}
          onSetQty={setQty}
          onRemove={removeFromCart}
          checkoutStep={checkoutStep}
          setCheckoutStep={setCheckoutStep}
          shipping={shipping}
          setShipping={setShipping}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          cardInfo={cardInfo}
          setCardInfo={setCardInfo}
          processing={processing}
          error={checkoutError}
          onPlaceOrder={placeOrder}
        />
      )}
    </div>
  );
}
