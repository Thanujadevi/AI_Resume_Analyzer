import { Link, useLocation } from "react-router-dom";
import { FileSearch } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <FileSearch className="text-primary" size={24} style={{ color: "var(--primary-color)" }} />
        <span>AI Resume Checker</span>
      </Link>
      
      <div className="navbar-links">
        <Link 
          to="/upload" 
          className={`navbar-link ${location.pathname === '/upload' ? 'active' : ''}`}
        >
          Evaluate Resume
        </Link>
        <Link 
          to="/admin" 
          className={`navbar-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
        >
          Admin Portal
        </Link>
      </div>
    </nav>
  );
}
