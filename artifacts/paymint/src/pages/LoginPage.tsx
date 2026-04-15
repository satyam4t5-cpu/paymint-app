import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, Globe } from "lucide-react";

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone)) errs.phone = "Enter a valid 10-digit number";
    if (!password) errs.password = "Password is required";
    return errs;
  }

  function handleLogin() {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onNavigate("home");
    }
  }

  return (
    <div className="mobile-container page-transition">
      {/* Header */}
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button
          onClick={() => onNavigate("login")}
          style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex", alignItems: "center" }}
        >
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <div />
        <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#6B7280", fontSize: "13px", fontWeight: "600" }}>
          <Globe size={16} />
          English
        </button>
      </div>

      {/* Hero Section */}
      <div style={{ padding: "32px 20px 0" }}>
        <div style={{
          width: "56px", height: "56px", background: "#FFC107", borderRadius: "16px",
          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px"
        }}>
          <span style={{ fontSize: "26px", fontWeight: "900", color: "#1A1A2E", letterSpacing: "-1px" }}>P</span>
        </div>
        <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Account Login</h1>
        <p style={{ fontSize: "14px", color: "#9CA3AF", margin: "0 0 32px" }}>Welcome back! Sign in to your account</p>

        {/* Phone Number */}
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
            />
          </div>
          {errors.phone && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.phone}</p>}
        </div>

        {/* Password */}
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
            />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.password}</p>}
        </div>

        {/* Login Button */}
        <button className="pm-btn-yellow" onClick={handleLogin} style={{ marginBottom: "12px" }}>
          Log In
        </button>

        {/* Help Center Button */}
        <button className="pm-btn-gray" style={{ marginBottom: "28px" }}>
          Help Center
        </button>

        {/* Register link */}
        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "14px", color: "#9CA3AF" }}>No Account? </span>
          <span
            onClick={() => onNavigate("register")}
            style={{ fontSize: "14px", color: "#FFC107", fontWeight: "700", cursor: "pointer" }}
          >
            Register Now »
          </span>
        </div>
      </div>
    </div>
  );
}
