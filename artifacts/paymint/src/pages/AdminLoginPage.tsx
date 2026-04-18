import { useState } from "react";
import { Eye, EyeOff, Shield } from "lucide-react";

interface AdminLoginPageProps {
  onLogin: () => void;
}

export default function AdminLoginPage({ onLogin }: AdminLoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  function handleLogin() {
    if (username === "admin" && password === "admin123") {
      localStorage.setItem("paymint_admin", "1");
      onLogin();
    } else {
      setError("Invalid username or password.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1A1A2E", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "22px", padding: "36px 28px", width: "100%", maxWidth: "360px", boxShadow: "0 24px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ width: "58px", height: "58px", background: "#FFF8E1", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <Shield size={28} color="#FFC107" />
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 5px" }}>Admin Panel</h2>
          <p style={{ fontSize: "13px", color: "#9CA3AF", margin: 0 }}>Paymint Admin Access</p>
        </div>

        {error && (
          <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "10px", padding: "10px 14px", marginBottom: "16px", fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Username</label>
          <input
            className="pm-input"
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(""); }}
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Password</label>
          <div className="pass-wrapper">
            <input className="pm-input" type={showPass ? "text" : "password"} placeholder="Enter password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
            <button className="eye-btn" onClick={() => setShowPass(!showPass)}>{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </div>

        <button className="pm-btn-yellow" onClick={handleLogin}>Login to Admin</button>
      </div>
    </div>
  );
}
