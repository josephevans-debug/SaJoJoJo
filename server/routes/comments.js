import { requireAuth } from "../middleware/auth.js";
import { Comment, Post, User } from "../db.js";

const author = { model: User, as: "author", attributes: ["username"] };

async function findPost(id) {
  return /^\d{1,9}$/.test(id) ? Post.findByPk(id) : null;
}

export default function commentRoutes(app) {
  app.get("/api/posts/:id/comments/count", async (req, res) => {
    const post = await findPost(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const count = await Comment.count({ where: { postId: post.id } });
    res.json({ count });
  });

  app.get("/api/posts/:id/comments", requireAuth, async (req, res) => {
    const post = await findPost(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const myComment = await Comment.findOne({
      where: { postId: post.id, userId: req.user.id },
    });
    if (!myComment) {
      const count = await Comment.count({ where: { postId: post.id } });
      return res.json({ hasCommented: false, count, comments: [] });
    }

    const comments = await Comment.findAll({
      where: { postId: post.id },
      include: author,
      order: [
        ["createdAt", "ASC"],
        ["id", "ASC"],
      ],
    });
    res.json({ hasCommented: true, comments });
  });

  app.post("/api/posts/:id/comments", requireAuth, async (req, res) => {
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
    if (!body || body.length > 1000) {
      return res
        .status(400)
        .json({ error: "Comment must be 1 to 1000 characters" });
    }
    const post = await findPost(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const parentId = req.body.parentId ?? null;
    if (parentId !== null) {
      const mine = await Comment.findOne({
        where: { postId: post.id, userId: req.user.id },
      });
      if (!mine) {
        return res.status(403).json({ error: "Comment on this post first" });
      }
      const parent = /^\d{1,9}$/.test(parentId)
        ? await Comment.findOne({ where: { id: parentId, postId: post.id } })
        : null;
      if (!parent || parent.parentId !== null) {
        return res.status(400).json({ error: "Cannot reply to that comment" });
      }
    }

    const comment = await Comment.create({
      body,
      parentId,
      postId: post.id,
      userId: req.user.id,
    });
    res.status(201).json(comment);
  });

  app.delete("/api/comments/:id", requireAuth, async (req, res) => {
    const comment = /^\d{1,9}$/.test(req.params.id)
      ? await Comment.findByPk(req.params.id)
      : null;
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }
    if (comment.userId !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own comments" });
    }
    await comment.destroy();
    res.json({ message: "Deleted" });
  });
}
