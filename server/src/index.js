import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import productsRouter from "./routes/products.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import uploadsRouter from "./routes/uploads.js";
import path from "path";
import fs from "fs";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

// Ensure uploads directory exists and serve it
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

app.use("/api/uploads", uploadsRouter);
app.use("/api/auth", authRouter);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable." });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Erreur serveur." });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Cabinet N°7 API en écoute sur le port ${PORT}`));
  })
  .catch((err) => {
    console.warn("Démarrage du serveur malgré l'absence de MongoDB :", err.message);
    app.listen(PORT, () => console.log(`Cabinet N°7 API en écoute sur le port ${PORT}`));
  });
