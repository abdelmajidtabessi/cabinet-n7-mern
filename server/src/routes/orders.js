import { Router } from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { connectDB, getDBStatus } from "../db.js";
import { seedProducts } from "../data/seedProducts.js";
import { requireAdmin } from "../utils/auth.js";

const router = Router();
const fallbackProducts = seedProducts.map((product, index) => ({ ...product, id: `fallback-${index + 1}` }));

const PAYMENT_METHODS = ["card", "paypal", "applepay", "transfer"];

router.get("/", requireAdmin, async (_req, res, next) => {
  try {
    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      res.json([]);
      return;
    }

    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// Crée une commande : le prix et le stock sont toujours recalculés
// côté serveur à partir de la base, jamais depuis les valeurs envoyées par le client.
router.post("/", async (req, res, next) => {
  const { items, shipping, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Le panier est vide." });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ error: "Mode de paiement invalide." });
  }
  if (!shipping?.name || !shipping?.email || !shipping?.address) {
    return res.status(400).json({ error: "Les informations de livraison sont incomplètes." });
  }

  // Note : les mises à jour de stock ci-dessous utilisent des opérations
  // atomiques par produit (findOneAndUpdate avec condition sur le stock),
  // ce qui fonctionne sur une instance MongoDB autonome. Pour une garantie
  // transactionnelle multi-documents en production, utilisez un replica set
  // MongoDB (ou Atlas) et remplacez ce bloc par une session/transaction.
  const updatedProducts = [];
  try {
    await connectDB();
    const status = getDBStatus();
    const orderItems = [];
    let subtotal = 0;

    if (!status.ready) {
      for (const { productId, qty } of items) {
        if (!qty || qty <= 0) continue;
        const existing = fallbackProducts.find((item) => item.id === productId);
        if (!existing) {
          return res.status(404).json({ error: `Produit ${productId} introuvable.` });
        }
        if (existing.stock < qty) {
          return res.status(409).json({ error: `Stock insuffisant pour "${existing.name}".` });
        }
        existing.stock -= qty;
        orderItems.push({ product: productId, name: existing.name, price: existing.price, qty });
        subtotal += existing.price * qty;
      }

      if (orderItems.length === 0) {
        return res.status(400).json({ error: "Le panier est vide." });
      }

      const shippingCost = subtotal >= 80 ? 0 : 6.9;
      const total = subtotal + shippingCost;
      const order = { id: `demo-order-${Date.now()}`, items: orderItems, subtotal, shippingCost, total, paymentMethod, shipping, createdAt: new Date().toISOString() };
      res.status(201).json(order);
      return;
    }

    for (const { productId, qty } of items) {
      if (!qty || qty <= 0) continue;
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) {
        const existing = await Product.findById(productId);
        if (!existing) {
          return res.status(404).json({ error: `Produit ${productId} introuvable.` });
        }
        return res.status(409).json({ error: `Stock insuffisant pour "${existing.name}".` });
      }
      updatedProducts.push({ id: productId, qty });
      orderItems.push({ product: product._id, name: product.name, price: product.price, qty });
      subtotal += product.price * qty;
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ error: "Le panier est vide." });
    }

    const shippingCost = subtotal >= 80 ? 0 : 6.9;
    const total = subtotal + shippingCost;

    const order = await Order.create({ items: orderItems, subtotal, shippingCost, total, paymentMethod, shipping });
    res.status(201).json(order);
  } catch (err) {
    for (const { id, qty } of updatedProducts) {
      await Product.findByIdAndUpdate(id, { $inc: { stock: qty } }).catch(() => {});
    }
    next(err);
  }
});

export default router;
