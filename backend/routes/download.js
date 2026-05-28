// routes/download.js
import express from "express";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../services/s3.js";
import Translation from "../models/Translation.js";
import path from "path";

const router = express.Router();

router.get("/translation/:id/download", async (req, res) => {
  try {
    const id = req.params.id;
    const rec = await Translation.findById(id);
    if (!rec) return res.status(404).json({ error: "Not found" });
    if (!rec.translatedS3Key) return res.status(404).json({ error: "No translated file" });

    const cmd = new GetObjectCommand({ Bucket: process.env.S3_BUCKET_NAME, Key: rec.translatedS3Key });
    const s3Resp = await s3.send(cmd);
    res.setHeader("Content-Disposition", `attachment; filename="${path.basename(rec.translatedS3Key)}"`);
    if (s3Resp.ContentType) res.setHeader("Content-Type", s3Resp.ContentType);
    const stream = s3Resp.Body;
    stream.pipe(res);
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ error: "Download failed" });
  }
});

export default router;
