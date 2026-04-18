import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, Globe, Loader2 } from "lucide-react";
import { dbRegister } from "@/lib/supabase";
import { saveUser } from "@/lib/storage";
import type { User } from "@/lib/storage";

interface RegisterPageProps {
  onLogin: (user: User) => void;
  onNavigate: (page: string) => void;
}

export default function RegisterPage({ onLogin, onNavigate }: RegisterPageProps) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone)) errs.phone = "Enter a valid 10-digit number";
    if (!password) errs.password = "Password is required";
    else if (password.length < 6) errs.password = "Password must be at least 6 characters";
    if (!confirmPassword) errs.confirm = "Please confirm your password";
    else if (password !== confirmPassword) errs.confirm = "Passwords do not match";
    if (!agreed) errs.agreed = "Please agree to the terms";
    return errs;
  }

  async function handleRegister() {
    const errs = validate();
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const { user: dbUser, error } = await dbRegister(phone, password);
      if (error || !dbUser) {
        setServerError(error ?? "Registration failed. Please try again.");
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
        <button onClick={() => onNavigate("login")} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <span style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E" }}>Paymint</span>
        <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#6B7280", fontSize: "13px", fontWeight: "600" }}>
          <Globe size={16} /> English
        </button>
      </div>

      <div style={{ padding: "24px 20px 100px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 6px", letterSpacing: "-0.5px" }}>Create Account</h1>
        <p style={{ fontSize: "14px", color: "#9CA3AF", margin: "0 0 28px" }}>Sign up to start earning with Paymint</p>

        {serverError && (
          <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "12px", padding: "12px 14px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "16px" }}>⚠️</span>
            <span style={{ fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>{serverError}</span>
          </div>
        )}

        <div style={{ marginBottom: "16px" }}>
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

        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Login Password</label>
          <div className="pass-wrapper">
            <input
              className="pm-input"
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.password}</p>}
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Confirm Password</label>
          <div className="pass-wrapper">
            <input
              className="pm-input"
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
            <button className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirm && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.confirm}</p>}
        </div>

        <div style={{ marginBottom: "22px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>
            Invitation Code <span style={{ color: "#B0B0B0", fontWeight: "400" }}>(Optional)</span>
          </label>
          <input
            className="pm-input"
            type="text"
            placeholder="Enter invitation code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            disabled={loading}
          />
        </div>

        <div style={{ marginBottom: errors.agreed ? "8px" : "28px", display: "flex", alignItems: "flex-start", gap: "10px" }}>
          <input className="pm-checkbox" type="checkbox" id="terms" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: "2px" }} />
          <label htmlFor="terms" style={{ fontSize: "14px", color: "#555", lineHeight: "1.5", cursor: "pointer" }}>
            I have agreed to the <span style={{ color: "#FFC107", fontWeight: "600" }}>User Agreement</span>
          </label>
        </div>
        {errors.agreed && <p style={{ color: "#EF4444", fontSize: "12px", margin: "0 0 20px 4px" }}>{errors.agreed}</p>}

        <button
          className="pm-btn-yellow"
          onClick={handleRegister}
          disabled={loading}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}
        >
          {loading && <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />}
          {loading ? "Creating account..." : "Register"}
        </button>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <span style={{ fontSize: "14px", color: "#9CA3AF" }}>Already have an account? </span>
          <span onClick={() => onNavigate("login")} style={{ fontSize: "14px", color: "#FFC107", fontWeight: "700", cursor: "pointer" }}>
            Login Now »
          </span>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
