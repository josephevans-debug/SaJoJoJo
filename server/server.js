import "dotenv/config";
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import cookieParser from "cookie-parser";
import { requireAuth } from "./middleware/auth.js";
// import { readFile } from "node:fs/promises";
import { sequelize, User, Post } from "./db.js";
import { Op } from "sequelize";

const app = express();
const PORT = 5000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ message: "Server is running" });
});

app.get("/api/posts", async (req, res) => {
  const posts = await Post.findAll({
    include: { model: User, as: "author", attributes: ["username"] },
    order: [["createdAt", "DESC"]],
  });
  res.json(posts);
});

app.get("/api/posts/:id", async (req, res) => {
  const post = await Post.findByPk(req.params.id, {
    include: { model: User, as: "author", attributes: ["username"] },
  });
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }
  res.json(post);
});

app.post("/api/register", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (
    typeof username !== "string" ||
    username.trim() === "" ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res
      .status(400)
      .json({ error: "Username and 8+ character password required" });
  }
  if (await User.findOne({ where: { username } })) {
    return res.status(409).json({ error: "That username is taken" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    user = await User.create({ username, passwordHash });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "That username is taken" });
    }
    throw err;
  }
  res.status(201).json({ id: user.id, username: user.username });
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Username and password required" });
  }
  const user = await User.findOne({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Wrong username or password" });
  }
  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
  });
  res.json({ id: user.id, username: user.username });
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ id: req.user.id, username: req.user.username });
});

app.get("/api/search", async (req, res) => {
  const q = (req.query.q ?? "").trim();
  if (q === "") return res.json([]);

  const posts = await Post.findAll({
    where: {
      [Op.or]: [
        { title: { [Op.iLike]: `%${q}%` } },
        { body:  { [Op.iLike]: `%${q}%` } },
      ],
    },
    include: { model: User, as: "author", attributes: ["username"] },
    order: [["createdAt", "DESC"]],
  });
  res.json(posts);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

