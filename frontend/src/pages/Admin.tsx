import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, Briefcase, Download, Trash, Plus } from "lucide-react";
import axios from "axios";

export default function Admin() {
  const [activeTab, setActiveTab] = useState<"applicants" | "roles">("applicants");

  // Applicants State
  const [applicants, setApplicants] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");

  // Roles State
  const [roles, setRoles] = useState<any[]>([]);
  const [newRoleTitle, setNewRoleTitle] = useState("");
  const [newRoleKeywords, setNewRoleKeywords] = useState("");

  useEffect(() => {
    fetchApplicants();
    fetchRoles();
  }, []);

  const fetchApplicants = async () => {
    const { data } = await axios.get("http://localhost:3001/api/applicants");
    setApplicants(data);
  };

  const fetchRoles = async () => {
    const { data } = await axios.get("http://localhost:3001/api/roles");
    setRoles(data);
  };

  const updateStatus = async (id: number, status: string) => {
    await axios.patch(`http://localhost:3001/api/applicants/${id}/status`, { status });
    fetchApplicants();
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const keywordsArray = newRoleKeywords.split(",").map(k => k.trim()).filter(k => k.length > 0);
    
    if (!newRoleTitle || keywordsArray.length === 0) return;

    await axios.post("http://localhost:3001/api/roles", {
      title: newRoleTitle,
      keywords: keywordsArray
    });

    setNewRoleTitle("");
    setNewRoleKeywords("");
    fetchRoles();
  };

  const handleDeleteRole = async (id: number) => {
    if (confirm("Are you sure? This role might be linked to existing applicants.")) {
      await axios.delete(`http://localhost:3001/api/roles/${id}`);
      fetchRoles();
    }
  };

  const exportCSV = () => {
    const headers = "Name,Email,Role,Score,Status,Created At\n";
    const csv = applicants.map(a => 
      `${a.name},${a.email || ''},${a.role_title},${a.score},${a.status},${new Date(a.created_at).toLocaleString()}`
    ).join("\n");

    const blob = new Blob([headers + csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "applicants.csv";
    a.click();
  };

  const filteredApplicants = statusFilter === "All" 
    ? applicants 
    : applicants.filter(a => a.status === statusFilter);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: "4rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h2>HR Admin Dashboard</h2>
          <p style={{ color: "var(--text-muted)", marginTop: "0.25rem" }}>Manage job roles, keyword sets, and review evaluated applicants.</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid var(--border-color)" }}>
        <button 
          onClick={() => setActiveTab("applicants")}
          style={{ 
            background: "none", border: "none", padding: "1rem 2rem", fontSize: "1rem", fontWeight: 500, cursor: "pointer",
            borderBottom: activeTab === "applicants" ? "2px solid var(--primary-color)" : "2px solid transparent",
            color: activeTab === "applicants" ? "var(--primary-color)" : "var(--text-muted)",
            display: "flex", alignItems: "center", gap: "0.5rem"
          }}
        >
          <Users size={20} /> Applicants ({applicants.length})
        </button>
        <button 
          onClick={() => setActiveTab("roles")}
          style={{ 
            background: "none", border: "none", padding: "1rem 2rem", fontSize: "1rem", fontWeight: 500, cursor: "pointer",
            borderBottom: activeTab === "roles" ? "2px solid var(--primary-color)" : "2px solid transparent",
            color: activeTab === "roles" ? "var(--primary-color)" : "var(--text-muted)",
            display: "flex", alignItems: "center", gap: "0.5rem"
          }}
        >
          <Briefcase size={20} /> Manage Roles
        </button>
      </div>

      {/* Applicants Tab */}
      {activeTab === "applicants" && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value)}
                style={{ padding: "0.5rem 1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}
              >
                <option value="All">All Statuses</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <button onClick={exportCSV} className="btn btn-outline">
              <Download size={16} /> Export CSV
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border-color)", color: "var(--text-muted)" }}>
                  <th style={{ padding: "1rem" }}>Applicant</th>
                  <th style={{ padding: "1rem" }}>Applied Role</th>
                  <th style={{ padding: "1rem" }}>Rank Score</th>
                  <th style={{ padding: "1rem" }}>Date</th>
                  <th style={{ padding: "1rem" }}>Status</th>
                  <th style={{ padding: "1rem" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplicants.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>No applicants found.</td>
                  </tr>
                ) : (
                  filteredApplicants.map((a) => (
                    <tr key={a.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                      <td style={{ padding: "1rem" }}>
                        <div style={{ fontWeight: 500 }}>{a.name}</div>
                        <div style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>{a.email || "No email"}</div>
                      </td>
                      <td style={{ padding: "1rem" }}>{a.role_title}</td>
                      <td style={{ padding: "1rem" }}>
                        <span style={{ 
                          fontWeight: 600, 
                          color: a.score >= 80 ? "var(--success-color)" : a.score >= 50 ? "var(--warning-color)" : "var(--error-color)" 
                        }}>
                          {a.score}%
                        </span>
                      </td>
                      <td style={{ padding: "1rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
                        {new Date(a.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: "1rem" }}>
                        <select 
                          value={a.status}
                          onChange={(e) => updateStatus(a.id, e.target.value)}
                          style={{
                            padding: "0.25rem 0.5rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 500,
                            border: "none", cursor: "pointer",
                            backgroundColor: a.status === "Shortlisted" ? "var(--success-bg)" : a.status === "Rejected" ? "var(--error-bg)" : "var(--bg-color)",
                            color: a.status === "Shortlisted" ? "var(--success-color)" : a.status === "Rejected" ? "var(--error-color)" : "var(--text-main)"
                          }}
                        >
                          <option value="Under Review">Reviewing</option>
                          <option value="Shortlisted">Shortlist</option>
                          <option value="Rejected">Reject</option>
                        </select>
                      </td>
                      <td style={{ padding: "1rem" }}>
                        <Link to={`/results/${a.id}`} style={{ color: "var(--primary-color)", fontWeight: 500, textDecoration: "none" }}>View Report</Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Roles Tab */}
      {activeTab === "roles" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem", alignItems: "start" }}>
          
          {/* Create Role Form */}
          <div className="card">
            <h3 style={{ marginBottom: "1.5rem" }}>Create New Role</h3>
            <form onSubmit={handleCreateRole} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>Role Title</label>
                <input 
                  type="text" 
                  value={newRoleTitle} 
                  onChange={e => setNewRoleTitle(e.target.value)} 
                  placeholder="e.g. Frontend Developer"
                  style={{ width: "100%", padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>Required Skills / Keywords</label>
                <textarea 
                  value={newRoleKeywords} 
                  onChange={e => setNewRoleKeywords(e.target.value)} 
                  placeholder="React, TypeScript, CSS, Node.js (Comma separated)"
                  rows={4}
                  style={{ width: "100%", padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", resize: "vertical" }}
                  required
                />
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>AI engine will compare resumes against these exact keywords.</p>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: "0.5rem" }}>
                <Plus size={18} /> Add Role
              </button>
            </form>
          </div>

          {/* Roles List */}
          <div className="card">
            <h3 style={{ marginBottom: "1.5rem" }}>Active Roles</h3>
            {roles.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No roles defined yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {roles.map(r => (
                  <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "1rem", border: "1px solid var(--border-color)", borderRadius: "var(--radius-md)" }}>
                    <div>
                      <h4 style={{ marginBottom: "0.5rem" }}>{r.title}</h4>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                        {r.keywords.map((kw: string, i: number) => (
                          <span key={i} className="badge" style={{ background: "var(--bg-color)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => handleDeleteRole(r.id)} style={{ background: "none", border: "none", color: "var(--error-color)", cursor: "pointer", padding: "0.5rem" }}>
                      <Trash size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
