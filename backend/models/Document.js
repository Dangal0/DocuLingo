import mongoose from "mongoose";

const DocumentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    storage: { type: String, enum: ["local", "s3"], default: "local" },
    location: { type: String, required: true }, // local path or s3 key
  },
  { timestamps: true }
);

export default mongoose.model("Document", DocumentSchema);
