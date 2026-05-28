import mongoose from "mongoose";

const translationSchema = new mongoose.Schema({
  userId: { type: String, default: "anonymous" },
  originalFileName: { type: String, required: true },
  originalS3Key: { type: String, required: true },
  translatedS3Key: { type: String },
  originalLanguage: { type: String, required: true },
  targetLanguage: { type: String, required: true },
  status: {
    type: String,
    enum: ["processing", "done", "failed"],
    default: "processing"
  },

  notes: String
}, { timestamps: true });

export default mongoose.model("Translation", translationSchema);
