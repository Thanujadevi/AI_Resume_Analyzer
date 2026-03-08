import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { getDb } from "../database";
import { parsePdf, parseDocx, analyzeResume } from "../services/analyzer";

const router = Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' && ext !== '.doc' && ext !== '.docx') {
      return cb(new Error("Only PDF and DOC/DOCX files are allowed"));
    }
    cb(null, true);
  }
});

router.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { applicantName, applicantEmail, roleId } = req.body;
    if (!applicantName || !roleId) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "applicantName and roleId are required" });
    }

    const db = await getDb();
    const role = await db.get("SELECT * FROM roles WHERE id = ?", [roleId]);
    if (!role) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: "Role not found" });
    }

    const roleKeywords = JSON.parse(role.keywords) as string[];

    const ext = path.extname(req.file.originalname).toLowerCase();
    let text = "";
    if (ext === '.pdf') {
      text = await parsePdf(req.file.path);
    } else {
      text = await parseDocx(req.file.path);
    }

    fs.unlinkSync(req.file.path);

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Could not extract text from the file." });
    }

    const analysis = analyzeResume(text, roleKeywords);

    const result = await db.run(
      `INSERT INTO applicants (name, email, resume_text, role_id, score, status, match_details) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        applicantName, 
        applicantEmail || null, 
        text, 
        roleId, 
        analysis.score, 
        "Under Review",
        JSON.stringify(analysis)
      ]
    );

    res.json({
      id: result.lastID,
      analysis
    });

  } catch (error: any) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message || "Failed to process resume" });
  }
});

router.get("/", async (req, res) => {
  try {
    const db = await getDb();
    const applicants = await db.all(`
      SELECT a.id, a.name, a.email, a.role_id, a.score, a.status, a.match_details, a.created_at, r.title as role_title
      FROM applicants a
      LEFT JOIN roles r ON a.role_id = r.id
      ORDER BY a.created_at DESC
    `);
    
    const formatted = applicants.map(a => ({
      ...a,
      match_details: a.match_details ? JSON.parse(a.match_details) : null
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching applicants:", error);
    res.status(500).json({ error: "Failed to fetch applicants" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const applicant = await db.get(`
      SELECT a.*, r.title as role_title
      FROM applicants a
      LEFT JOIN roles r ON a.role_id = r.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!applicant) {
      return res.status(404).json({ error: "Applicant not found" });
    }

    applicant.match_details = applicant.match_details ? JSON.parse(applicant.match_details) : null;
    res.json(applicant);
  } catch (error) {
    console.error("Error fetching applicant:", error);
    res.status(500).json({ error: "Failed to fetch applicant" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Shortlisted", "Rejected", "Under Review"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const db = await getDb();
    await db.run("UPDATE applicants SET status = ? WHERE id = ?", [status, req.params.id]);
    
    res.json({ success: true, status });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ error: "Failed to update status" });
  }
});

export default router;
