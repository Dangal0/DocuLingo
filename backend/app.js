import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs-extra";
import path from "path";
import morgan from "morgan";
import mongoose from "mongoose";
import historyRoutes from "./routes/history.js";
import filesRoutes from "./routes/files.js";
import translateRoutes from "./routes/translate.js";
import downloadRoutes from "./routes/download.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const TMP_DIR = path.join(process.cwd(), "tmp");
fs.ensureDirSync(path.join(process.cwd(),'tmp'));
fs.ensureDirSync(path.join(process.cwd(),'uploads','originals'));


// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

// Mount routers
app.use("/api/history", historyRoutes);

app.use("/api/files", filesRoutes);

app.use("/api/translate", translateRoutes);
app.use("/api/download", downloadRoutes);
// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/doculingo_dev";
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
