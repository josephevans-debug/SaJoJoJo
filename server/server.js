import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import postRoutes from "./routes/posts.js";
import authRoutes from "./routes/auth.js";
import commentRoutes from "./routes/comments.js";
import searchRoutes from "./routes/search.js";
import communityRoutes from "./routes/communities.js";
// import { readFile } from "node:fs/promises";

const app = express();
const PORT = 5000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ message: "Server is running" });
});

postRoutes(app);
authRoutes(app);
commentRoutes(app);
searchRoutes(app);
communityRoutes(app);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
