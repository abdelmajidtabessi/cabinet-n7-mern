import mongoose from "mongoose";

let dbReady = false;
let dbError = null;

export async function connectDB() {
  if (dbReady) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    dbError = new Error("MONGODB_URI manquant dans le fichier .env");
    console.warn("MongoDB non configuré : le serveur utilisera un catalogue de démonstration en mémoire.");
    return;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri);
    dbReady = true;
    console.log("MongoDB connecté :", mongoose.connection.name);
  } catch (err) {
    dbError = err;
    console.warn("MongoDB indisponible : le serveur utilisera un catalogue de démonstration en mémoire.", err.message);
  }
}

export function getDBStatus() {
  return { ready: dbReady, error: dbError };
}
