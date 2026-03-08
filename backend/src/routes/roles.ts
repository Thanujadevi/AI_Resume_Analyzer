import { Router } from "express";
import { getDb } from "../database";

const router = Router();

// Get all roles
router.get("/", async (req, res) => {
  try {
    const db = await getDb();
    const roles = await db.all("SELECT * FROM roles ORDER BY created_at DESC");
    
    // Parse keywords JSON string to array
    const formattedRoles = roles.map(r => ({
      ...r,
      keywords: JSON.parse(r.keywords)
    }));
    
    res.json(formattedRoles);
  } catch (error) {
    console.error("Error fetching roles:", error);
    res.status(500).json({ error: "Failed to fetch roles" });
  }
});

// Create a new role
router.post("/", async (req, res) => {
  try {
    const { title, keywords } = req.body;
    
    if (!title || !keywords || !Array.isArray(keywords)) {
      return res.status(400).json({ error: "Invalid payload. 'title' and 'keywords' array required." });
    }

    const db = await getDb();
    const result = await db.run(
      "INSERT INTO roles (title, keywords) VALUES (?, ?)",
      [title, JSON.stringify(keywords.map((k: string) => k.toLowerCase()))]
    );

    res.status(201).json({ id: result.lastID, title, keywords });
  } catch (error) {
    console.error("Error creating role:", error);
    res.status(500).json({ error: "Failed to create role" });
  }
});

// Delete a role
router.delete("/:id", async (req, res) => {
  try {
    const db = await getDb();
    await db.run("DELETE FROM roles WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting role:", error);
    res.status(500).json({ error: "Failed to delete role" });
  }
});

export default router;
