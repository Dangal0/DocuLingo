// services/s3.js
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

//  S3 CLIENT
export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

//  UPLOAD FUNCTION
export async function uploadToS3(localFilePath, key, contentType = "text/plain; charset=utf-8") {
  const fileStream = fs.createReadStream(localFilePath);

  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,                 // e.g., "uploads/abc.docx" or "translated/out-hi.docx"
    Body: fileStream,
    ContentType: contentType,
  };

  await s3.send(new PutObjectCommand(params));

  return {
    key,                             // store in DB
    url: `s3://${process.env.S3_BUCKET_NAME}/${key}`,  // optional display
  };
}

//  DOWNLOAD FUNCTION
export async function downloadFromS3(key, localPath) {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
  });

  const response = await s3.send(command);
  const readStream = response.Body;

  await new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(localPath);
    readStream.pipe(writeStream);
    readStream.on("error", reject);
    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
  });

  return localPath;
}

// Optional helper if other files need stream parameters
export function getObjectStreamParams(key) {
  return {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
  };
}
