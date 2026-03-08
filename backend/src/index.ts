import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { getDb } from "./database";
import rolesRouter from "./routes/roles";
import applicantsRouter from "./routes/applicants";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/roles", rolesRouter);
app.use("/api/applicants", applicantsRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  try {
    // Initialize database
    await getDb();
    console.log("Database initialized");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
