import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { dbLogin } from "@/lib/supabase";
import { saveUser } from "@/lib/storage";
import type { User } from "@/lib/storage";

interface LoginPageProps {
  onLogin: (user: User) => void;
  onNavigate: (page: string) => void;
}

const L = {
  en: { title: "Account Login", phone: "Phone Number", password: "Password", forgot: "Forgot Password?", login: "Log In", help: "Help Center", noAccount: "No Account?", register: "Register Now »", placeholder: "Enter 10-digit number", passPlaceholder: "Enter your password", lang: "हिंदी" },
  hi: { title: "अकाउंट लॉगिन", phone: "फ़ोन नंबर", password: "पासवर्ड", forgot: "पासवर्ड भूल गए?", login: "लॉगिन करें", help: "सहायता केंद्र", noAccount: "अकाउंट नहीं है?", register: "अभी रजिस्टर करें »", placeholder: "10 अंकों का नंबर", passPlaceholder: "पासवर्ड दर्ज करें", lang: "English" },
};

export default function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [lang, setLang] = useState<"en" | "hi">(() => (localStorage.getItem("paymint_lang") as "en" | "hi") || "en");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const t = L[lang];

  function toggleLang() {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    localStorage.setItem("paymint_lang", next);
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = lang === "en" ? "Phone number is required" : "फ़ोन नंबर आवश्यक है";
    else if (!/^\d{10}$/.test(phone)) errs.phone = lang === "en" ? "Enter a valid 10-digit number" : "सही 10 अंकों का नंबर डालें";
    if (!password) errs.password = lang === "en" ? "Password is required" : "पासवर्ड आवश्यक है";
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
      if (error || !dbUser) { setServerError(error ?? "Login failed."); return; }
      const sessionUser: User = { phone: dbUser.phone, uid: dbUser.uid, balance: dbUser.balance, language: lang };
      saveUser(sessionUser);
      onLogin(sessionUser);
    } catch {
      setServerError(lang === "en" ? "Network error. Check your connection." : "नेटवर्क त्रुटि।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mobile-container page-transition" style={{ background: "#fff", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ width: "36px" }} />
        <div style={{ width: "44px", height: "44px", background: "#FFC107", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(255,193,7,0.35)" }}>
          <span style={{ fontSize: "22px", fontWeight: "900", color: "#1A1A2E" }}>P</span>
        </div>
        <button onClick={toggleLang} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "7px 12px", cursor: "pointer", fontSize: "12px", fontWeight: "700", color: "#1A1A2E" }}>
          {t.lang}
        </button>
      </div>

      <div style={{ padding: "28px 22px 0" }}>
        <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 28px", letterSpacing: "-0.5px" }}>{t.title}</h1>

        {serverError && (
          <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "12px", padding: "11px 14px", marginBottom: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
            <span>⚠️</span>
            <span style={{ fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>{serverError}</span>
          </div>
        )}

        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>{t.phone}</label>
          <div className="phone-row">
            <div className="phone-prefix"><span style={{ fontSize: "18px" }}>🇮🇳</span><span>+91</span></div>
            <input className="phone-prefix-input" type="tel" maxLength={10} placeholder={t.placeholder} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} disabled={loading} />
          </div>
          {errors.phone && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.phone}</p>}
        </div>

        <div style={{ marginBottom: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555" }}>{t.password}</label>
            <span onClick={() => onNavigate("forgot")} style={{ fontSize: "13px", color: "#FFC107", fontWeight: "600", cursor: "pointer" }}>{t.forgot}</span>
          </div>
          <div className="pass-wrapper">
            <input className="pm-input" type={showPassword ? "text" : "password"} placeholder={t.passPlaceholder} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogin()} disabled={loading} />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {errors.password && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.password}</p>}
        </div>

        <button className="pm-btn-yellow" onClick={handleLogin} disabled={loading} style={{ marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}>
          {loading && <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />}
          {loading ? (lang === "en" ? "Signing in..." : "लॉगिन हो रहा है...") : t.login}
        </button>

        <button className="pm-btn-gray" style={{ marginBottom: "28px" }} onClick={() => window.open("https://t.me/+cBoMpsTRfsRmZmE9", "_blank")} disabled={loading}>
          {t.help}
        </button>

        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "14px", color: "#9CA3AF" }}>{t.noAccount} </span>
          <span onClick={() => onNavigate("register")} style={{ fontSize: "14px", color: "#FFC107", fontWeight: "700", cursor: "pointer" }}>{t.register}</span>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
