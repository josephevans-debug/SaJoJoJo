import { Community, sequelize } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export default function communityRoutes(app) {
  app.get("/api/communities", async (req, res) => {
    const communities = await Community.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    });
    res.json(communities);
  });

  app.post("/api/communities", requireAuth, async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name) {
      return res.status(400).json({ error: "Community name is required" });
    }
    if (name.length > 50) {
      return res.status(400).json({ error: "Community name must be 50 characters or fewer" });
    }
    const taken = await Community.findOne({
      where: sequelize.where(sequelize.fn("lower", sequelize.col("name")), name.toLowerCase()),
    });
    if (taken) {
      return res.status(409).json({ error: "That community already exists" });
    }
    const community = await Community.create({ name });
    res.status(201).json(community);
  });
}
