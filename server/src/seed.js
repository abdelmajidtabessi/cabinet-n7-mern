import "dotenv/config";
import { connectDB } from "./db.js";
import Product from "./models/Product.js";
import { seedProducts } from "./data/seedProducts.js";
import mongoose from "mongoose";

async function run() {
  await connectDB();
  const count = await Product.countDocuments();
  if (count > 0) {
    console.log(`La collection contient déjà ${count} produit(s). Aucun ajout effectué.`);
  } else {
    await Product.insertMany(seedProducts);
    console.log(`${seedProducts.length} produits insérés.`);
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
