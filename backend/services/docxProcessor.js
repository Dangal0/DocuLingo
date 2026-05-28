// services/docxProcessor.js
import fs from "fs-extra";
import path from "path";
import mammoth from "mammoth";
import AdmZip from "adm-zip";
import { Document, Packer, Paragraph, TextRun, Media } from "docx";

export async function extractTextAndMedia(localPath, workDir) {
  // workDir - temporary folder to write extracted media
  await fs.ensureDir(workDir);
  // extract raw text (mammoth returns html and plain text)
  const { value: plainText } = await mammoth.extractRawText({ path: localPath });

  // extract media files
  const zip = new AdmZip(localPath);
  const zipEntries = zip.getEntries();
  const mediaFiles = [];
  zipEntries.forEach((entry) => {
    if (entry.entryName.startsWith("word/media/") && !entry.isDirectory) {
      const outPath = path.join(workDir, path.basename(entry.entryName));
      fs.writeFileSync(outPath, entry.getData());
      mediaFiles.push(outPath);
    }
  });

  return { text: plainText, mediaFiles };
}

export async function buildDocxFromTranslated(translatedText, mediaFiles = [], outPath) {
  // Split by double-newline to form paragraphs
  const paragraphs = translatedText.split(/\r?\n\r?\n/).map(p => new Paragraph({ children: [ new TextRun(p) ] }));

  const doc = new Document({
    sections: [
      {
        children: [
          ...paragraphs,
          // append images at end (best-effort)
          ...mediaFiles.map(m => {
            const imageBuffer = fs.readFileSync(m);
            const image = Media.addImage(doc, imageBuffer);
            return new Paragraph(image);
          })
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(outPath, buffer);
  return outPath;
}
