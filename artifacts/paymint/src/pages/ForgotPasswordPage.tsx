import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import { dbChangePassword } from "@/lib/supabase";

interface ForgotPasswordPageProps {
  onBack: () => void;
}

export default function ForgotPasswordPage({ onBack }: ForgotPasswordPageProps) {
  const [phone, setPhone] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  function validate() {
    const errs: Record<string, string> = {};
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone)) errs.phone = "Enter a valid 10-digit number";
    if (!oldPassword) errs.old = "Old password is required";
    if (!newPassword) errs.new = "New password is required";
    else if (newPassword.length < 6) errs.new = "Minimum 6 characters";
    else if (newPassword === oldPassword) errs.new = "New password must be different";
    return errs;
  }

  async function handleSubmit() {
    const errs = validate();
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const { success: ok, error } = await dbChangePassword(phone, oldPassword, newPassword);
      if (!ok || error) { setServerError(error ?? "Failed to change password."); return; }
      setSuccess(true);
    } catch {
      setServerError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mobile-container page-transition" style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", gap: "12px" }}>
        <button onClick={onBack} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <h2 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Change Password</h2>
      </div>

      {success ? (
        <div style={{ padding: "60px 24px", textAlign: "center" }}>
          <div style={{ width: "70px", height: "70px", background: "#F0FDF4", borderRadius: "22px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <CheckCircle size={36} color="#16A34A" />
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 10px" }}>Password Changed!</h3>
          <p style={{ fontSize: "14px", color: "#9CA3AF", margin: "0 0 28px" }}>Your password has been updated successfully.</p>
          <button className="pm-btn-yellow" onClick={onBack}>Back to Login</button>
        </div>
      ) : (
        <div style={{ padding: "28px 22px 0" }}>
          <p style={{ fontSize: "13px", color: "#9CA3AF", margin: "0 0 24px", lineHeight: "1.6" }}>
            Enter your registered phone number and set a new password.
          </p>

          {serverError && (
            <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "12px", padding: "11px 14px", marginBottom: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
              <span>⚠️</span>
              <span style={{ fontSize: "13px", color: "#DC2626", fontWeight: "600" }}>{serverError}</span>
            </div>
          )}

          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Mobile Number</label>
            <div className="phone-row">
              <div className="phone-prefix"><span style={{ fontSize: "18px" }}>🇮🇳</span><span>+91</span></div>
              <input className="phone-prefix-input" type="tel" maxLength={10} placeholder="Registered phone number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} disabled={loading} />
            </div>
            {errors.phone && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.phone}</p>}
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Old Password</label>
            <div className="pass-wrapper">
              <input className="pm-input" type={showOld ? "text" : "password"} placeholder="Enter current password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} disabled={loading} />
              <button className="eye-btn" onClick={() => setShowOld(!showOld)}>{showOld ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {errors.old && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.old}</p>}
          </div>

          <div style={{ marginBottom: "30px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>New Password</label>
            <div className="pass-wrapper">
              <input className="pm-input" type={showNew ? "text" : "password"} placeholder="Enter new password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSubmit()} disabled={loading} />
              <button className="eye-btn" onClick={() => setShowNew(!showNew)}>{showNew ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {errors.new && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{errors.new}</p>}
          </div>

          <button className="pm-btn-yellow" onClick={handleSubmit} disabled={loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}>
            {loading && <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />}
            {loading ? "Updating..." : "Change Password"}
          </button>
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
