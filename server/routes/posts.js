import { requireAuth } from "../middleware/auth.js";
import { Post, User } from "../db.js";

const author = { model: User, as: "author", attributes: ["username"] };

export default function postRoutes(app) {
  app.get("/api/posts", async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );
    const rows = await Post.findAll({
      include: author,
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
      limit: limit + 1,
      offset: (page - 1) * limit,
    });
    res.json({
      posts: rows.slice(0, limit),
      page,
      hasMore: rows.length > limit,
    });
  });

  app.post("/api/posts", requireAuth, async (req, res) => {
    const [title, body, community] = ["title", "body", "community"].map((key) =>
      typeof req.body?.[key] === "string" ? req.body[key].trim() : ""
    );
    if (!title || !body || !community) {
      return res
        .status(400)
        .json({ error: "Title, body and community are required" });
    }
    if (title.length > 100 || body.length > 5000 || community.length > 50) {
      return res.status(400).json({ error: "Title, body or community is too long" });
    }
    const post = await Post.create({
      title,
      body,
      community,
      userId: req.user.id,
    });
    res.status(201).json(post);
  });

  app.get("/api/posts/:id", async (req, res) => {
    const post = await Post.findByPk(req.params.id, { include: author });
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
  });
}
