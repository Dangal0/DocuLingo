// routes/files.js
import express from "express";
import path from "path";
import fs from "fs-extra";
import multer from "multer";
import Document from "../models/Document.js";
import { uploadToS3 } from "../services/s3.js";

const router = express.Router();

const UPLOADS_DIR = path.join(process.cwd(), "uploads", "originals");
fs.ensureDirSync(UPLOADS_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || "20971520") } });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const f = req.file;
    if (!f) return res.status(400).json({ error: "No file" });

    // create DB record with temporary local path (we will upload)
    const doc = await Document.create({
      originalName: f.originalname,
      mimeType: f.mimetype,
      sizeBytes: f.size,
      storage: "local",
      location: f.path
    });

    // upload to S3
    const s3Key = `uploads/${path.basename(f.path)}`;
    await uploadToS3(f.path, s3Key, f.mimetype);

    doc.storage = "s3";
    doc.location = s3Key; // store s3 key
    await doc.save();

    // optional: remove local file to save disk space
    await fs.remove(f.path);

    res.status(201).json(doc);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 }).lean();
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: "Failed to list documents" });
  }
});

export default router;
