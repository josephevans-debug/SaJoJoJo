import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/auth.js";
import { User } from "../db.js";

//This is for writing the methods for authentication ie login , signup and logout
// write app.get or app.post with the full /api/... path, adding requireAuth where login is needed
//this way we dont have merge conflicts when 3 people try to write the methods in one server.js file

export default function authRoutes(app) {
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

  // app.post("/api/example", requireAuth, async (req, res) => { ... });
}
