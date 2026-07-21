import React from "react";
import { X, Minus, Plus, Trash2, ChevronLeft, Check, CreditCard, Wallet, Smartphone, Landmark, Loader2 } from "lucide-react";
import { Field, SpecimenIcon } from "./Shared.jsx";
import { fmtPrice } from "../api.js";

export default function CartDrawer({
  items, total, shippingCost, grandTotal, onClose, onSetQty, onRemove,
  checkoutStep, setCheckoutStep, shipping, setShipping, paymentMethod, setPaymentMethod,
  cardInfo, setCardInfo, processing, error, onPlaceOrder,
}) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 180, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(34,28,26,0.45)" }} />
      <div style={{ position: "relative", width: 440, maxWidth: "100%", height: "100%", background: "var(--parchment)", borderLeft: "1px solid var(--line)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h3 className="serif" style={{ fontSize: 19, margin: 0 }}>
            {checkoutStep === "confirmation" ? "Commande confirmée" : checkoutStep ? "Finaliser la commande" : "Votre panier"}
          </h3>
          <button className="btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {error && (
            <p style={{ background: "rgba(110,42,52,0.08)", color: "var(--burgundy)", fontSize: 13, padding: "10px 12px", borderRadius: 2, marginBottom: 16 }}>
              {error}
            </p>
          )}
          {checkoutStep === "confirmation" ? (
            <ConfirmationView onClose={onClose} />
          ) : checkoutStep === "shipping" ? (
            <ShippingForm shipping={shipping} setShipping={setShipping} />
          ) : checkoutStep === "payment" ? (
            <PaymentForm paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} cardInfo={cardInfo} setCardInfo={setCardInfo} />
          ) : (
            <CartItemsList items={items} onSetQty={onSetQty} onRemove={onRemove} />
          )}
        </div>

        {checkoutStep !== "confirmation" && (
          <div style={{ borderTop: "1px solid var(--line)", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, color: "rgba(34,28,26,0.65)" }}>
              <span>Sous-total</span>
              <span className="mono">{fmtPrice(total)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 12, color: "rgba(34,28,26,0.65)" }}>
              <span>Livraison</span>
              <span className="mono">{shippingCost === 0 ? "Offerte" : fmtPrice(shippingCost)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
              <span>Total</span>
              <span className="mono">{fmtPrice(grandTotal)}</span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {checkoutStep && (
                <button className="btn" onClick={() => setCheckoutStep(checkoutStep === "payment" ? "shipping" : null)} style={{ padding: "12px 16px", border: "1px solid var(--line)", borderRadius: 2, display: "flex", alignItems: "center", gap: 4 }}>
                  <ChevronLeft size={15} /> Retour
                </button>
              )}
              {!checkoutStep && (
                <button className="btn" disabled={items.length === 0} onClick={() => setCheckoutStep("shipping")} style={{ flex: 1, padding: "13px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 14 }}>
                  Passer la commande
                </button>
              )}
              {checkoutStep === "shipping" && (
                <button className="btn" disabled={!shipping.name || !shipping.address || !shipping.email} onClick={() => setCheckoutStep("payment")} style={{ flex: 1, padding: "13px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 14 }}>
                  Continuer vers le paiement
                </button>
              )}
              {checkoutStep === "payment" && (
                <button className="btn" disabled={processing} onClick={onPlaceOrder} style={{ flex: 1, padding: "13px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  {processing ? (
                    <>
                      <Loader2 size={15} className="spin" /> Traitement…
                    </>
                  ) : (
                    `Payer ${fmtPrice(grandTotal)}`
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CartItemsList({ items, onSetQty, onRemove }) {
  if (items.length === 0) {
    return (
      <div className="empty-state" style={{ padding: 20 }}>
        <h4 className="serif" style={{ fontSize: 18, marginBottom: 8 }}>
          Votre panier est encore vide
        </h4>
        <p style={{ color: "rgba(34,28,26,0.65)", lineHeight: 1.6, marginBottom: 12 }}>
          Explorez le catalogue et ajoutez une pièce remarquable à votre collection.
        </p>
        <p className="mono" style={{ fontSize: 12.5, color: "var(--brass)", margin: 0 }}>
          Livraison offerte dès 120 TND
        </p>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {items.map((item) => (
        <div key={item.id} style={{ display: "flex", gap: 12, alignItems: "center", paddingBottom: 16, borderBottom: "1px solid var(--line)" }}>
          <SpecimenIcon category={item.category} size={44} />
          <div style={{ flex: 1 }}>
            <p className="serif" style={{ fontSize: 14.5, margin: "0 0 4px" }}>
              {item.name}
            </p>
            <p className="mono" style={{ fontSize: 13, margin: 0 }}>
              {fmtPrice(item.price)}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 2 }}>
            <button className="btn" onClick={() => onSetQty(item.id, item.qty - 1)} style={{ padding: "5px 9px" }}>
              <Minus size={12} />
            </button>
            <span className="mono" style={{ padding: "0 9px", fontSize: 13 }}>
              {item.qty}
            </span>
            <button className="btn" onClick={() => onSetQty(item.id, item.qty + 1)} style={{ padding: "5px 9px" }}>
              <Plus size={12} />
            </button>
          </div>
          <button className="btn" onClick={() => onRemove(item.id)} style={{ color: "var(--burgundy)" }}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

function ShippingForm({ shipping, setShipping }) {
  const set = (k) => (e) => setShipping({ ...shipping, [k]: e.target.value });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Field label="Nom complet">
        <input className="input" value={shipping.name} onChange={set("name")} placeholder="Camille Dubreuil" />
      </Field>
      <Field label="Adresse e-mail">
        <input className="input" type="email" value={shipping.email} onChange={set("email")} placeholder="camille@example.com" />
      </Field>
      <Field label="Adresse">
        <input className="input" value={shipping.address} onChange={set("address")} placeholder="12 rue des Archives" />
      </Field>
      <div style={{ display: "flex", gap: 12 }}>
        <Field label="Ville">
          <input className="input" value={shipping.city} onChange={set("city")} placeholder="Tunis" />
        </Field>
        <Field label="Code postal">
          <input className="input" value={shipping.zip} onChange={set("zip")} placeholder="1000" />
        </Field>
      </div>
    </div>
  );
}

const PAYMENT_METHODS = [
  { id: "card", label: "Carte bancaire", icon: CreditCard },
  { id: "paypal", label: "PayPal", icon: Wallet },
  { id: "applepay", label: "Apple Pay", icon: Smartphone },
  { id: "transfer", label: "Virement bancaire", icon: Landmark },
];

function PaymentForm({ paymentMethod, setPaymentMethod, cardInfo, setCardInfo }) {
  return (
    <div>
      <p style={{ fontSize: 12.5, color: "rgba(34,28,26,0.6)", marginBottom: 12 }}>Mode de paiement</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {PAYMENT_METHODS.map((m) => {
          const Icon = m.icon;
          const active = paymentMethod === m.id;
          return (
            <button
              key={m.id}
              className="btn"
              onClick={() => setPaymentMethod(m.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 14px",
                border: active ? "1px solid var(--forest)" : "1px solid var(--line)",
                background: active ? "rgba(30,57,50,0.06)" : "transparent",
                borderRadius: 2,
                fontSize: 13,
              }}
            >
              <Icon size={16} /> {m.label}
            </button>
          );
        })}
      </div>
      {paymentMethod === "card" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Numéro de carte">
            <input className="input" value={cardInfo.number} onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })} placeholder="4242 4242 4242 4242" />
          </Field>
          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Expiration">
              <input className="input" value={cardInfo.expiry} onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })} placeholder="MM/AA" />
            </Field>
            <Field label="CVC">
              <input className="input" value={cardInfo.cvc} onChange={(e) => setCardInfo({ ...cardInfo, cvc: e.target.value })} placeholder="123" />
            </Field>
          </div>
        </div>
      )}
      {paymentMethod !== "card" && (
        <p style={{ fontSize: 13, color: "rgba(34,28,26,0.6)", lineHeight: 1.5 }}>
          Vous serez redirigé vers {PAYMENT_METHODS.find((m) => m.id === paymentMethod).label} pour confirmer le paiement.
        </p>
      )}
      <p className="mono" style={{ fontSize: 11, color: "rgba(34,28,26,0.4)", marginTop: 18, lineHeight: 1.5 }}>
        Démonstration : branchez un vrai prestataire (Stripe, PayPal…) côté serveur pour traiter de vrais paiements.
      </p>
    </div>
  );
}

function ConfirmationView({ onClose }) {
  return (
    <div style={{ textAlign: "center", padding: "30px 0" }}>
      <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--forest)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
        <Check size={26} color="#F5F0E4" />
      </div>
      <h3 className="serif" style={{ fontSize: 20, marginBottom: 8 }}>
        Merci pour votre commande
      </h3>
      <p style={{ fontSize: 13.5, color: "rgba(34,28,26,0.65)", lineHeight: 1.6, marginBottom: 20 }}>
        Un e-mail de confirmation va vous être envoyé. Votre pièce sera préparée avec soin par notre atelier.
      </p>
      <button className="btn" onClick={onClose} style={{ padding: "11px 20px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2, fontSize: 13 }}>
        Retour au catalogue
      </button>
    </div>
  );
}
