import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react";
import { dbRegister } from "@/lib/supabase";
import { saveUser } from "@/lib/storage";
import type { User } from "@/lib/storage";

interface RegisterPageProps {
  onLogin: (user: User) => void;
  onNavigate: (page: string) => void;
}

const L = {
  en: { title: "Register", phone: "Phone Number", password: "Login Password", confirm: "Confirm Password", invite: "Invitation Code", inviteOpt: "(Optional)", terms: "I agree to the ", agreement: "User Agreement", register: "Register", already: "Already have an account?", login: "Login Now »", placeholder: "Enter 10-digit number", passPlaceholder: "At least 6 characters", confirmPlaceholder: "Re-enter your password", invitePlaceholder: "Enter invitation code", lang: "हिंदी" },
  hi: { title: "पंजीकरण", phone: "फ़ोन नंबर", password: "लॉगिन पासवर्ड", confirm: "पासवर्ड की पुष्टि", invite: "आमंत्रण कोड", inviteOpt: "(वैकल्पिक)", terms: "मैं सहमत हूँ ", agreement: "उपयोगकर्ता अनुबंध", register: "पंजीकरण करें", already: "पहले से अकाउंट है?", login: "अभी लॉगिन करें »", placeholder: "10 अंकों का नंबर", passPlaceholder: "कम से कम 6 अक्षर", confirmPlaceholder: "पासवर्ड दोबारा डालें", invitePlaceholder: "आमंत्रण कोड दर्ज करें", lang: "English" },
};

export default function RegisterPage({ onLogin, onNavigate }: RegisterPageProps) {
  const [lang, setLang] = useState<"en" | "hi">(() => (localStorage.getItem("paymint_lang") as "en" | "hi") || "en");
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
  const t = L[lang];

  function toggleLang() {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    localStorage.setItem("paymint_lang", next);
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = lang === "en" ? "Phone number is required" : "फ़ोन नंबर आवश्यक है";
    else if (!/^\d{10}$/.test(phone)) errs.phone = lang === "en" ? "Valid 10-digit number required" : "10 अंकों का नंबर आवश्यक है";
    if (!password) errs.password = lang === "en" ? "Password is required" : "पासवर्ड आवश्यक है";
    else if (password.length < 6) errs.password = lang === "en" ? "Minimum 6 characters" : "कम से कम 6 अक्षर";
    if (password !== confirmPassword) errs.confirm = lang === "en" ? "Passwords do not match" : "पासवर्ड मेल नहीं खाते";
    if (!agreed) errs.agreed = lang === "en" ? "Please agree to the terms" : "नियम स्वीकार करें";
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
      if (error || !dbUser) { setServerError(error ?? "Registration failed."); return; }
      const sessionUser: User = { phone: dbUser.phone, uid: dbUser.uid, balance: dbUser.balance, language: lang };
      saveUser(sessionUser);
      onLogin(sessionUser);
    } catch {
      setServerError(lang === "en" ? "Network error." : "नेटवर्क त्रुटि।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mobile-container page-transition" style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={() => onNavigate("login")} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <span style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E" }}>Paymint</span>
        <button onClick={toggleLang} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "7px 12px", cursor: "pointer", fontSize: "12px", fontWeight: "700", color: "#1A1A2E" }}>
          {t.lang}
        </button>
      </div>

      <div style={{ padding: "24px 22px 100px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 24px", letterSpacing: "-0.5px" }}>{t.title}</h1>

        {serverError && (
          <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "12px", padding: "11px 14px", marginBottom: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
            <span>⚠️</span>
            <span style={{ fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>{serverError}</span>
          </div>
        )}

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>{t.phone}</label>
          <div className="phone-row">
            <div className="phone-prefix"><span style={{ fontSize: "18px" }}>🇮🇳</span><span>+91</span></div>
            <input className="phone-prefix-input" type="tel" maxLength={10} placeholder={t.placeholder} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} disabled={loading} />
          </div>
          {errors.phone && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.phone}</p>}
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>{t.password}</label>
          <div className="pass-wrapper">
            <input className="pm-input" type={showPassword ? "text" : "password"} placeholder={t.passPlaceholder} value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {errors.password && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.password}</p>}
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>{t.confirm}</label>
          <div className="pass-wrapper">
            <input className="pm-input" type={showConfirm ? "text" : "password"} placeholder={t.confirmPlaceholder} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={loading} />
            <button className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>{showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {errors.confirm && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.confirm}</p>}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>
            {t.invite} <span style={{ color: "#B0B0B0", fontWeight: "400" }}>{t.inviteOpt}</span>
          </label>
          <input className="pm-input" type="text" placeholder={t.invitePlaceholder} value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} disabled={loading} />
        </div>

        <div style={{ marginBottom: errors.agreed ? "6px" : "24px", display: "flex", alignItems: "flex-start", gap: "10px" }}>
          <input className="pm-checkbox" type="checkbox" id="terms" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: "3px" }} />
          <label htmlFor="terms" style={{ fontSize: "13px", color: "#555", lineHeight: "1.5", cursor: "pointer" }}>
            {t.terms}<span style={{ color: "#FFC107", fontWeight: "600" }}>{t.agreement}</span>
          </label>
        </div>
        {errors.agreed && <p style={{ color: "#EF4444", fontSize: "12px", margin: "0 0 18px 4px" }}>{errors.agreed}</p>}

        <button className="pm-btn-yellow" onClick={handleRegister} disabled={loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}>
          {loading && <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />}
          {loading ? (lang === "en" ? "Creating..." : "बन रहा है...") : t.register}
        </button>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <span style={{ fontSize: "13px", color: "#9CA3AF" }}>{t.already} </span>
          <span onClick={() => onNavigate("login")} style={{ fontSize: "13px", color: "#FFC107", fontWeight: "700", cursor: "pointer" }}>{t.login}</span>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
