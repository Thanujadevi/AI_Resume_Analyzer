import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Zap, BarChart } from "lucide-react";

export default function Home() {
  return (
    <div className="home-container animate-fade-in" style={{ textAlign: "center", padding: "4rem 0" }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "1.5rem", color: "var(--text-main)" }}>
        Hire Smarter with AI Resume Analysis
      </h1>
      <p style={{ fontSize: "1.25rem", color: "var(--text-muted)", maxWidth: "800px", margin: "0 auto 3rem auto" }}>
        Instantly match applicant resumes against role-specific requirements. Get comprehensive compatibility scores, detect missing skills, and analyze formatting structure in seconds.
      </p>
      
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginBottom: "5rem" }}>
        <Link to="/upload" className="btn btn-primary" style={{ padding: "1rem 2rem", fontSize: "1.125rem" }}>
          Start Evaluating <ArrowRight size={20} />
        </Link>
        <Link to="/admin" className="btn btn-outline" style={{ padding: "1rem 2rem", fontSize: "1.125rem" }}>
          Admin Portal
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", textAlign: "left" }}>
        <div className="card">
          <div style={{ background: "var(--success-bg)", width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
            <Zap size={24} color="var(--success-color)" />
          </div>
          <h3>Automated Keyword Matching</h3>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Extracts text from PDFs and DOCX files automatically comparing against customized role keywords.</p>
        </div>
        
        <div className="card">
          <div style={{ background: "var(--primary-color)", opacity: 0.1, width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
             <BarChart size={24} color="var(--primary-color)" style={{ opacity: 1 }} />
          </div>
          <div style={{ marginTop: "-58px", marginLeft: "64px", marginBottom: "40px" }}>
             <h3 style={{ margin: 0 }}>Visual Scoring</h3>
          </div>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Get a clear 0-100 compatibility rank with actionable feedback on missing skills and requirements.</p>
        </div>

        <div className="card">
          <div style={{ background: "var(--warning-bg)", width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
            <ShieldCheck size={24} color="var(--warning-color)" />
          </div>
          <h3>Format & Quality Checks</h3>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Detects standard sections like Education and Experience, and flags resumes that are too short or long.</p>
        </div>
      </div>
    </div>
  );
}
