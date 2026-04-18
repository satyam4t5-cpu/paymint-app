import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, Globe, Loader2 } from "lucide-react";
import { dbLogin } from "@/lib/supabase";
import { saveUser } from "@/lib/storage";
import type { User } from "@/lib/storage";

interface LoginPageProps {
  onLogin: (user: User) => void;
  onNavigate: (page: string) => void;
}

export default function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone)) errs.phone = "Enter a valid 10-digit number";
    if (!password) errs.password = "Password is required";
    return errs;
  }

  async function handleLogin() {
    const errs = validate();
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const { user: dbUser, error } = await dbLogin(phone, password);
      if (error || !dbUser) {
        setServerError(error ?? "Login failed. Please try again.");
        return;
      }
      const sessionUser: User = {
        phone: dbUser.phone,
        uid: dbUser.uid,
        balance: dbUser.balance,
        language: "en",
      };
      saveUser(sessionUser);
      onLogin(sessionUser);
    } catch {
      setServerError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mobile-container page-transition">
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <div />
        <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#6B7280", fontSize: "13px", fontWeight: "600" }}>
          <Globe size={16} /> English
        </button>
      </div>

      <div style={{ padding: "32px 20px 0" }}>
        <div style={{ width: "56px", height: "56px", background: "#FFC107", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", boxShadow: "0 8px 20px rgba(255,193,7,0.35)" }}>
          <span style={{ fontSize: "26px", fontWeight: "900", color: "#1A1A2E" }}>P</span>
        </div>
        <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Account Login</h1>
        <p style={{ fontSize: "14px", color: "#9CA3AF", margin: "0 0 32px" }}>Welcome back! Sign in to your account</p>

        {serverError && (
          <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "12px", padding: "12px 14px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "16px" }}>⚠️</span>
            <span style={{ fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>{serverError}</span>
          </div>
        )}

        <div style={{ marginBottom: "18px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Phone Number</label>
          <div className="phone-row">
            <div className="phone-prefix">
              <span style={{ fontSize: "18px" }}>🇮🇳</span>
              <span>+91</span>
            </div>
            <input
              className="phone-prefix-input"
              type="tel"
              maxLength={10}
              placeholder="Please enter your phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              disabled={loading}
            />
          </div>
          {errors.phone && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.phone}</p>}
        </div>

        <div style={{ marginBottom: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555" }}>Password</label>
            <span style={{ fontSize: "13px", color: "#FFC107", fontWeight: "600", cursor: "pointer" }}>Forgot Password?</span>
          </div>
          <div className="pass-wrapper">
            <input
              className="pm-input"
              type={showPassword ? "text" : "password"}
              placeholder="Please enter your login password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              disabled={loading}
            />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.password}</p>}
        </div>

        <button
          className="pm-btn-yellow"
          onClick={handleLogin}
          disabled={loading}
          style={{ marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}
        >
          {loading && <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />}
          {loading ? "Signing in..." : "Log In"}
        </button>

        <button className="pm-btn-gray" style={{ marginBottom: "28px" }} disabled={loading}>Help Center</button>

        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "14px", color: "#9CA3AF" }}>No Account? </span>
          <span onClick={() => onNavigate("register")} style={{ fontSize: "14px", color: "#FFC107", fontWeight: "700", cursor: "pointer" }}>
            Register Now »
          </span>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
