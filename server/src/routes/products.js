import { Router } from "express";
import Product, { CATEGORY_LIST } from "../models/Product.js";
import { connectDB, getDBStatus } from "../db.js";
import { seedProducts } from "../data/seedProducts.js";
import { parseProductQuery } from "../utils/productQuery.js";
import { requireAdmin } from "../utils/auth.js";

const router = Router();
const fallbackProducts = seedProducts.map((product, index) => ({ ...product, id: `fallback-${index + 1}` }));

router.get("/", async (req, res, next) => {
  try {
    const { search, category, page, limit } = parseProductQuery(req.query);
    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      const filtered = fallbackProducts.filter((product) => {
        const haystack = [product.name, product.category, product.description].filter(Boolean).join(" ").toLowerCase();
        const matchesSearch = !search || haystack.includes(search);
        const matchesCategory = category === "Tout" || product.category === category;
        return matchesSearch && matchesCategory;
      });
      const start = (page - 1) * limit;
      const paged = filtered.slice(start, start + limit);
      res.json({ products: paged, page, limit, total: filtered.length, hasMore: start + paged.length < filtered.length });
      return;
    }

    const baseQuery = Product.find().sort({ createdAt: 1 });
    const countQuery = Product.find().sort({ createdAt: 1 });

    if (search) {
      const regex = { $regex: search, $options: "i" };
      baseQuery.or([{ name: regex }, { description: regex }, { category: regex }]);
      countQuery.or([{ name: regex }, { description: regex }, { category: regex }]);
    }
    if (category !== "Tout") {
      baseQuery.where({ category });
      countQuery.where({ category });
    }

    const [products, total] = await Promise.all([
      baseQuery.skip((page - 1) * limit).limit(limit),
      countQuery.countDocuments(),
    ]);

    res.json({ products, page, limit, total, hasMore: page * limit < total });
  } catch (err) {
    next(err);
  }
});

router.get("/categories", (_req, res) => {
  res.json(CATEGORY_LIST);
});

router.get("/:id", async (req, res, next) => {
  try {
    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      const product = fallbackProducts.find((item) => item.id === req.params.id);
      if (!product) return res.status(404).json({ error: "Produit introuvable." });
      res.json(product);
      return;
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Produit introuvable." });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const { name, category, price, stock, description, imageUrl } = req.body;
    if (!name || !category || price == null) {
      return res.status(400).json({ error: "Nom, catégorie et prix sont requis." });
    }

    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      const product = {
        id: `fallback-${Date.now()}`,
        name,
        category,
        price,
        stock: stock || 0,
        description: description || "",
        imageUrl: imageUrl || "",
      };
      fallbackProducts.unshift(product);
      res.status(201).json(product);
      return;
    }

    const createdProduct = await Product.create({ name, category, price, stock: stock || 0, description: description || "", imageUrl: imageUrl || "" });
    res.status(201).json(createdProduct);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { name, category, price, stock, description, imageUrl } = req.body;
    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      const index = fallbackProducts.findIndex((item) => item.id === req.params.id);
      if (index === -1) return res.status(404).json({ error: "Produit introuvable." });
      fallbackProducts[index] = { ...fallbackProducts[index], name, category, price, stock, description, imageUrl: imageUrl || "" };
      res.json(fallbackProducts[index]);
      return;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, category, price, stock, description, imageUrl: imageUrl || "" },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: "Produit introuvable." });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await connectDB();
    const status = getDBStatus();
    if (!status.ready) {
      const index = fallbackProducts.findIndex((item) => item.id === req.params.id);
      if (index === -1) return res.status(404).json({ error: "Produit introuvable." });
      fallbackProducts.splice(index, 1);
      res.status(204).end();
      return;
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Produit introuvable." });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
