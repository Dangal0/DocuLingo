// services/translateService.js
import { TranslateClient, TranslateTextCommand } from "@aws-sdk/client-translate";
import dotenv from "dotenv";
dotenv.config();

const client = new TranslateClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// chunk text to max length ~4500 chars
function chunkText(text, max = 4500) {
  const chunks = [];
  let cur = "";
  const words = text.split(/\s+/);
  for (const w of words) {
    if ((cur + " " + w).length > max) {
      chunks.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + " " + w : w;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

export async function translateTextLong(text, sourceLang, targetLang) {
  const chunks = chunkText(text);
  const translatedChunks = [];
  for (const c of chunks) {
    const command = new TranslateTextCommand({
      Text: c,
      SourceLanguageCode: sourceLang,
      TargetLanguageCode: targetLang,
    });
    
    const resp = await client.send(command);
    translatedChunks.push(resp.TranslatedText);
  }
  return translatedChunks.join(" ");
}
