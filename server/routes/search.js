import { Op } from "sequelize";
import { Post, User } from "../db.js";

const author = { model: User, as: "author", attributes: ["username"] };

export default function searchRoutes(app) {
  app.get("/api/search", async (req, res) => {
    const q = String(req.query.q ?? "").trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );
    if (q === "") return res.json({ posts: [], page, hasMore: false });

    const rows = await Post.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.iLike]: `%${q}%` } },
          { body: { [Op.iLike]: `%${q}%` } },
        ],
      },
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
}
