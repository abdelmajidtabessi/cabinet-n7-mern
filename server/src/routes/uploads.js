import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import cloudinaryModule from "cloudinary";

const router = Router();

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname) || "";
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, name);
  },
});

function fileFilter(_req, file, cb) {
  const allowed = /jpeg|jpg|png|gif/;
  const mimetype = allowed.test(file.mimetype);
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  if (mimetype && ext) return cb(null, true);
  cb(new Error("Type de fichier non autorisé."));
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// Configure cloudinary if CLOUDINARY_URL is provided
const cloudinary = cloudinaryModule.v2;
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL });
}

router.post("/image", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Fichier manquant." });

  // If cloudinary configured, upload there and remove local file
  if (process.env.CLOUDINARY_URL) {
    try {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: "cabinet-n7" });
      // remove local file
      fs.unlink(req.file.path, () => {});
      return res.status(201).json({ url: result.secure_url });
    } catch (err) {
      return res.status(500).json({ error: "Erreur lors de l'upload Cloudinary." });
    }
  }

  // Default: serve local uploads
  const url = `/uploads/${req.file.filename}`;
  res.status(201).json({ url });
});

export default router;
