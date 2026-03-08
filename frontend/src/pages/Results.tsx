import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import axios from "axios";

type AnalysisDetails = {
  score: number;
  matchPercentage: number;
  missingKeywords: string[];
  matchedKeywords: string[];
  formatIssues: string[];
};

type ApplicantData = {
  name: string;
  role_title: string;
  match_details: AnalysisDetails;
};

// Simple Ring Progress component
const ScoreRing = ({ score }: { score: number }) => {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  let color = "var(--error-color)";
  if (score >= 80) color = "var(--success-color)";
  else if (score >= 50) color = "var(--warning-color)";

  return (
    <div style={{ position: "relative", width: "160px", height: "160px", margin: "0 auto" }}>
      <svg style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
        <circle 
          cx="80" cy="80" r={radius} 
          stroke="var(--border-color)" strokeWidth="12" fill="none" 
        />
        <circle 
          cx="80" cy="80" r={radius} 
          stroke={color} strokeWidth="12" fill="none" 
          strokeDasharray={circumference} 
          strokeDashoffset={strokeDashoffset} 
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: "2rem", fontWeight: 700, lineHeight: 1 }}>{score}%</span>
        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Match</span>
      </div>
    </div>
  );
};

export default function Results() {
  const { id } = useParams();
  const [data, setData] = useState<ApplicantData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/applicants/${id}`);
        setData(res.data);
      } catch (err) {
        console.error("Failed to load results", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: "4rem" }}>Loading results...</div>;
  }

  if (!data || !data.match_details) {
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <h2>Analysis Not Found</h2>
        <Link to="/upload" className="btn btn-primary" style={{ marginTop: "1rem" }}>Go Back</Link>
      </div>
    );
  }

  const { match_details } = data;
  
  let rankText = "Poor Fit";
  if (match_details.score >= 80) rankText = "Excellent Fit";
  else if (match_details.score >= 60) rankText = "Good Fit";
  else if (match_details.score >= 40) rankText = "Fair Fit";

  return (
    <div className="animate-fade-in" style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "4rem" }}>
      <Link to="/upload" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-muted)", textDecoration: "none", marginBottom: "2rem", fontWeight: 500 }}>
        <ArrowLeft size={16} /> Evaluate Another
      </Link>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2rem" }}>
        <div>
          <h2>Evaluation Results</h2>
          <p style={{ color: "var(--text-muted)", marginTop: "0.25rem" }}>
            Applicant: <strong style={{ color: "var(--text-main)" }}>{data.name}</strong> • Role: <strong style={{ color: "var(--text-main)" }}>{data.role_title}</strong>
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem", alignItems: "start" }}>
        {/* Score Card */}
        <div className="card" style={{ textAlign: "center" }}>
          <h3 style={{ marginBottom: "1.5rem" }}>Overall Ranking</h3>
          <ScoreRing score={match_details.score} />
          <h2 style={{ marginTop: "1.5rem", color: "var(--text-main)" }}>{rankText}</h2>
          
          <div style={{ marginTop: "2rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", textAlign: "left", fontSize: "0.875rem" }}>
            <div style={{ background: "var(--bg-color)", padding: "1rem", borderRadius: "var(--radius-md)" }}>
              <div style={{ color: "var(--text-muted)", marginBottom: "0.25rem" }}>Keywords</div>
              <strong style={{ fontSize: "1.25rem" }}>{match_details.matchPercentage}%</strong>
            </div>
            <div style={{ background: "var(--bg-color)", padding: "1rem", borderRadius: "var(--radius-md)" }}>
              <div style={{ color: "var(--text-muted)", marginBottom: "0.25rem" }}>Format Issues</div>
              <strong style={{ fontSize: "1.25rem", color: match_details.formatIssues.length > 0 ? "var(--warning-color)" : "inherit" }}>
                {match_details.formatIssues.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Details Card */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div className="card">
            <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <CheckCircle color="var(--success-color)" size={24} /> 
              Matched Skills & Keywords
            </h3>
            {match_details.matchedKeywords.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No required keywords were found in the resume.</p>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {match_details.matchedKeywords.map((kw, i) => (
                  <span key={i} className="badge badge-success" style={{ fontSize: "0.875rem", padding: "0.5rem 1rem" }}>{kw}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <XCircle color="var(--error-color)" size={24} /> 
              Missing Skills
            </h3>
            {match_details.missingKeywords.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>All required keywords are present!</p>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {match_details.missingKeywords.map((kw, i) => (
                  <span key={i} className="badge badge-error" style={{ fontSize: "0.875rem", padding: "0.5rem 1rem", opacity: 0.8 }}>{kw}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ borderLeft: match_details.formatIssues.length > 0 ? "4px solid var(--warning-color)" : "1px solid var(--border-color)" }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <AlertTriangle color={match_details.formatIssues.length > 0 ? "var(--warning-color)" : "var(--success-color)"} size={24} /> 
              Format & Structural Analysis
            </h3>
            {match_details.formatIssues.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>Resume structure looks good. Standard sections detected and length is appropriate.</p>
            ) : (
              <ul style={{ paddingLeft: "1.5rem", color: "var(--text-main)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {match_details.formatIssues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            )}
            
            {/* Improvement Suggestions add-on */}
            <h4 style={{ marginTop: "1.5rem", marginBottom: "1rem" }}>Suggested Next Steps</h4>
            <div style={{ background: "var(--bg-color)", padding: "1rem", borderRadius: "var(--radius-md)", fontSize: "0.875rem", color: "var(--text-muted)" }}>
              {match_details.missingKeywords.length > 0 && <p style={{ marginBottom: "0.5rem" }}>• Add practical examples of <strong>{match_details.missingKeywords.slice(0, 3).join(", ")}</strong> to your experience section.</p>}
              {match_details.formatIssues.length > 0 && <p style={{ marginBottom: "0.5rem" }}>• Address the structure warnings above to ensure ATS systems can parse your resume.</p>}
              <p>• Tailor bullet points to emphasize impact and quantifiable metrics rather than just listing responsibilities.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
