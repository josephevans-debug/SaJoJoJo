import { requireAuth } from "../middleware/auth.js";

//This is for writing the methods for checking if the user has commented already or not and to view the comments only if that boolean is true
// write app.get or app.post with the full /api/... path, adding requireAuth where login is needed
//this way we dont have merge conflicts when 3 people try to write the methods in one server.js file

export default function commentRoutes(app) {
  // app.post("/api/example", requireAuth, async (req, res) => { ... });
}
