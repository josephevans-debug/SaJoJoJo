import { Post, User, Like, sequelize, Community } from "../db.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const author = { model: User, as: "author", attributes: ["username"] };

export default function postRoutes(app) {
  app.get("/api/posts", optionalAuth, async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );
    const community = typeof req.query.community === "string" ? req.query.community : "";
    const rows = await Post.findAll({
      where: community ? { community } : {},
      include: author,
      order: sortOrder(req.query.sort),
      limit: limit + 1,
      offset: (page - 1) * limit,
    });
    res.json({
      posts: await addLikes(rows.slice(0, limit), req.user),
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
    const exists = await Community.findOne({ where: { name: community } });
    if (!exists) {
      return res.status(400).json({ error: "Pick a community from the list" });
    }
    const post = await Post.create({
      title,
      body,
      community,
      userId: req.user.id,
    });
    res.status(201).json(post);
  });

  app.get("/api/posts/:id", optionalAuth, async (req, res) => {
    const post = await Post.findByPk(req.params.id, { include: author });
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    const [withLikes] = await addLikes([post], req.user);
    res.json(withLikes);
  });

  app.delete("/api/posts/:id", requireAuth, async (req, res) => {
    const post = /^\d{1,9}$/.test(req.params.id)
      ? await Post.findByPk(req.params.id)
      : null;
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.userId !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own posts" });
    }
    await post.destroy();
    res.json({ message: "Deleted" });
  });

  app.post("/api/posts/:id/like", requireAuth, async (req, res) => {
    const postId = Number(req.params.id);
    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({error: "Post not found"});
    }

    const existing = await Like.findOne({ where: { userId: req.user.id, postId } });
    if (existing) {
      await existing.destroy();
    } else {
      await Like.create({ userId: req.user.id, postId});
    }

    const likeCount = await Like.count({ where: { postId }});
    res.json({ liked: !existing, likeCount });
  });
}

export async function addLikes(posts, user) {
  const likes = await Like.findAll({ where: { postId: posts.map(p => p.id) } });

  return posts.map(post => {
    const postLikes = likes.filter(l => l.postId === post.id);
    return {
      ...post.toJSON(),
      likeCount: postLikes.length,
      likedByMe: user ? postLikes.some(l => l.userId === user.id) : false,
    };
  });
}

export function sortOrder(sort) {
  if (sort === "top") {
    return [
      [sequelize.literal('(SELECT COUNT(*) FROM likes WHERE likes.post_id = "Post".id)'), "DESC"],
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ];
  }
  return [
    ["createdAt", "DESC"],
    ["id", "DESC"],
  ];
}