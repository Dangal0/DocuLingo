// routes/translate.js
import express from "express";
import fs from "fs-extra";
import path from "path";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3, uploadToS3 } from "../services/s3.js";
import { translateTextLong } from "../services/translateService.js";
import Document from "../models/Document.js";
import Translation from "../models/Translation.js";
import { extractTextAndMedia, buildDocxFromTranslated } from "../services/docxprocessor.js";

const router = express.Router();

// Ensure tmp exists
fs.ensureDirSync(path.join(process.cwd(), "tmp"));

function tmpFilePath(name) {
  return path.join(process.cwd(), "tmp", `${Date.now()}-${name}`);
}

async function downloadFromS3ToFile(s3KeyOrUri, outPath) {
  let key = s3KeyOrUri;

  // If stored as full s3:// URL → extract only the key
  if (key.startsWith("s3://")) {
    key = key.replace(`s3://${process.env.S3_BUCKET_NAME}/`, "");
  }

  const cmd = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key
  });

  const resp = await s3.send(cmd);

  await new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(outPath);
    resp.Body.pipe(ws);
    resp.Body.on("error", reject);
    ws.on("finish", resolve);
    ws.on("error", reject);
  });

  return outPath;
}

router.post("/", async (req, res) => {
  try {
    const { documentId, sourceLang = "auto", targetLang } = req.body;
    if (!documentId || !targetLang) return res.status(400).json({ error: "Missing documentId or targetLang" });

    const doc = await Document.findById(documentId);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    const ext = path.extname(doc.originalName).toLowerCase();
    if (![".txt", ".docx"].includes(ext)) {
        return res.status(400).json({
          error: "Unsupported file type. Only TXT and DOCX are supported."
        });
    }

    // create translation record as "processing"
    const tRec = await Translation.create({
      originalFileName: doc.originalName,
      originalS3Key: doc.location,
      originalLanguage: sourceLang,
      targetLanguage: targetLang,
      status: "processing",
    });

    // download original from s3 to tmp
    const localOrig = tmpFilePath(path.basename(doc.originalName));
    await downloadFromS3ToFile(doc.location, localOrig);
    
    let translatedS3Key = null;
    let translatedTextPreview = "";

    if (ext === ".txt") {
      const txt = await fs.readFile(localOrig, "utf8");
      const translated = await translateTextLong(txt, sourceLang, targetLang);
      const outTxtPath = tmpFilePath(`${path.basename(doc.originalName, ext)}-${targetLang}.txt`);
      await fs.writeFile(outTxtPath, translated, "utf8");
      const s3Key = `translated/${path.basename(outTxtPath)}`;
      await uploadToS3(outTxtPath, s3Key, "text/plain");
      translatedS3Key = s3Key;
      translatedTextPreview = translated.slice(0, 500);
    } else if (ext === ".docx") {
      const workDir = path.join(process.cwd(), "tmp", `work-${Date.now()}`);
      await fs.ensureDir(workDir);
      const { text, mediaFiles } = await extractTextAndMedia(localOrig, workDir);
      const translated = await translateTextLong(text, sourceLang, targetLang);
      const outDocx = tmpFilePath(`${path.basename(doc.originalName, ext)}-${targetLang}.docx`);
      await buildDocxFromTranslated(translated, mediaFiles, outDocx);
      const s3Key = `translated/${path.basename(outDocx)}`;
      await uploadToS3(outDocx, s3Key, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      translatedS3Key = s3Key;
      translatedTextPreview = translated.slice(0, 500);
      // cleanup workDir (optional)
      await fs.remove(workDir);
    } else {
      // unsupported types for now
      await tRec.updateOne({ status: "failed", notes: "Unsupported file type" });
      return res.status(400).json({ error: "Unsupported file type for translation" });
    }

    // update translation record
    tRec.translatedS3Key = translatedS3Key;
    tRec.status = "done";
    tRec.notes = translatedTextPreview;
    await tRec.save();

    // cleanup original tmp file
    await fs.remove(localOrig);

    res.json({ message: "Translation complete", record: tRec });
  } catch (err) {
    console.error("Translate route error:", err);
    // If tRec exists, mark failed
    try { if (typeof tRec !== "undefined") { await tRec.updateOne({ status: "failed", notes: err.message }); } } catch(e){}
    res.status(500).json({ error: "Translation failed", details: err.message });
  }
});

export default router;
