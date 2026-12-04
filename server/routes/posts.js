import { Post, User } from "../db.js";

const author = { model: User, as: "author", attributes: ["username"] };

export default function postRoutes(app) {
  // GET /api/posts?page=1&limit=10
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

  app.get("/api/posts/:id", async (req, res) => {
    const post = await Post.findByPk(req.params.id, { include: author });
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
  });
}
