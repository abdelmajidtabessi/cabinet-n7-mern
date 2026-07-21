import React, { useState } from "react";
import { Field } from "./Shared.jsx";

export default function AuthView({ user, mode, onLogin, onSignup, onLogout, onSwitchMode, error, processing }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isSignup = mode === "signup";

  const setField = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSignup) {
      await onSignup({ name: form.name.trim(), email: form.email.trim(), password: form.password });
    } else {
      await onLogin({ username: form.email.trim(), password: form.password });
    }
  };

  return (
    <main style={{ maxWidth: 520, margin: "0 auto", padding: "40px 32px 64px" }}>
      <div style={{ marginBottom: 32 }}>
        <p className="mono" style={{ fontSize: 11, color: "var(--brass)", letterSpacing: "0.1em", marginBottom: 6 }}>
          ACCÈS ADMINISTRATEUR
        </p>
        <h2 className="serif" style={{ fontSize: 26, margin: 0 }}>
          {user?.role === "client" ? "Espace réservé aux conservateurs" : isSignup ? "Créer un compte client" : "Connexion administrateur"}
        </h2>
      </div>

      {user?.role === "client" ? (
        <div className="card" style={{ padding: "24px 22px", marginBottom: 20 }}>
          <p style={{ margin: 0, color: "rgba(34,28,26,0.75)", lineHeight: 1.7 }}>
            Vous êtes connecté en tant que client. Seul un compte administrateur peut accéder à l'inventaire et aux commandes.
          </p>
          <button className="btn" onClick={onLogout} style={{ marginTop: 18, padding: "11px 16px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2 }}>
            Déconnexion
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, marginBottom: 20 }}>
          {isSignup && (
            <Field label="Nom complet">
              <input className="input" value={form.name} onChange={setField("name")} placeholder="Camille Dubreuil" />
            </Field>
          )}
          <Field label={isSignup ? "Adresse e-mail" : "Identifiant / email"}>
            <input className="input" value={form.email} onChange={setField("email")} placeholder={isSignup ? "camille@example.com" : "admin ou email"} />
          </Field>
          <Field label="Mot de passe">
            <input className="input" type="password" value={form.password} onChange={setField("password")} />
          </Field>
          {error && (
            <p style={{ color: "var(--burgundy)", fontSize: 13, margin: 0 }}>{error}</p>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn" type="submit" disabled={processing} style={{ flex: 1, padding: "12px 16px", background: "var(--forest)", color: "#F5F0E4", borderRadius: 2 }}>
              {processing ? "Traitement…" : isSignup ? "Créer un compte" : "Se connecter"}
            </button>
            <button type="button" className="btn" onClick={onSwitchMode} style={{ flex: 1, padding: "12px 16px", border: "1px solid var(--line)", borderRadius: 2 }}>
              {isSignup ? "Déjà un compte ?" : "Créer un compte client"}
            </button>
          </div>
          <p style={{ margin: 0, color: "rgba(34,28,26,0.65)", fontSize: 13, lineHeight: 1.6 }}>
            Les comptes clients permettent de passer commande, mais le panneau d'administration reste réservé au rôle <strong>admin</strong>.
          </p>
        </form>
      )}
    </main>
  );
}
