import { useState, useEffect } from "react";
import type { DragEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, FileText, AlertCircle, Loader2 } from "lucide-react";
import axios from "axios";

type Role = {
  id: number;
  title: string;
};

export default function Upload() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState<Role[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const { data } = await axios.get("http://localhost:3001/api/roles");
      setRoles(data);
      if (data.length > 0) {
        setRoleId(data[0].id.toString());
      }
    } catch (err) {
      console.error("Failed to fetch roles", err);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
    else if (e.type === "dragleave") setIsDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.pdf') && !selectedFile.name.endsWith('.docx') && !selectedFile.name.endsWith('.doc')) {
      setError("Please upload a valid PDF or DOC/DOCX file.");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be exactly or less than 5MB.");
      return;
    }
    setFile(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name || !roleId) {
      setError("Please fill out all required fields and upload a resume.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("applicantName", name);
    formData.append("applicantEmail", email);
    formData.append("roleId", roleId);

    try {
      const { data } = await axios.post("http://localhost:3001/api/applicants/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/results/${data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred during upload.");
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: "800px", margin: "2rem auto" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h2>Evaluate Applicant Resume</h2>
        <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Upload a resume to instantly check compatibility against role requirements.</p>
      </div>

      <div className="card">
        {error && (
          <div style={{ backgroundColor: "var(--error-bg)", color: "var(--error-color)", padding: "1rem", borderRadius: "var(--radius-md)", marginBottom: "1.5rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontWeight: 500 }}>Applicant Name *</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", width: "100%" }} 
                placeholder="John Doe" 
                required 
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontWeight: 500 }}>Applicant Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", width: "100%" }} 
                placeholder="john@example.com" 
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontWeight: 500 }}>Target Role *</label>
            <select 
              value={roleId} 
              onChange={(e) => setRoleId(e.target.value)} 
              style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", width: "100%", backgroundColor: "white" }} 
              required
            >
              {roles.length === 0 && <option value="">No roles available (Create in Admin)</option>}
              {roles.map((r) => (
                <option key={r.id} value={r.id.toString()}>{r.title}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontWeight: 500 }}>Upload Resume * (PDF/DOCX)</label>
            <div 
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: `2px dashed ${isDragActive ? 'var(--primary-color)' : 'var(--border-color)'}`,
                borderRadius: "var(--radius-lg)",
                padding: "3rem 2rem",
                textAlign: "center",
                backgroundColor: isDragActive ? 'rgba(37, 99, 235, 0.05)' : 'var(--bg-color)',
                transition: "all 0.2s ease",
                cursor: "pointer"
              }}
              onClick={() => document.getElementById("file-upload")?.click()}
            >
              <input 
                id="file-upload" 
                type="file" 
                style={{ display: "none" }} 
                onChange={handleFileInput} 
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
              />
              
              {!file ? (
                <>
                  <UploadCloud size={48} color="var(--text-muted)" style={{ margin: "0 auto 1rem auto" }} />
                  <h4 style={{ marginBottom: "0.5rem" }}>Drop your file here, or click to browse</h4>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Supports PDF, DOC, DOCX up to 5MB</p>
                </>
              ) : (
                <>
                  <FileText size={48} color="var(--primary-color)" style={{ margin: "0 auto 1rem auto" }} />
                  <h4 style={{ marginBottom: "0.5rem", color: "var(--primary-color)" }}>{file.name}</h4>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </>
              )}
            </div>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: "100%", padding: "1rem" }} 
              disabled={isLoading || !file || !name || !roleId || roles.length === 0}
            >
              {isLoading ? (
                <><Loader2 className="animate-spin" style={{ animation: "spin 1s linear infinite" }} size={20} /> Analyzing Resume...</>
              ) : (
                "Analyze Applicant"
              )}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
