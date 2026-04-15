import { useState } from "react";
import {
  Copy, CheckCircle, Settings, LogOut, Globe, ChevronRight,
  Wallet, Lock, FileText, ArrowLeftRight, BookOpen, ShoppingCart,
  TrendingUp, HelpCircle, User, Shield
} from "lucide-react";
import { T, Lang } from "@/lib/translations";
import type { User as UserType } from "@/lib/storage";
import { updateUserLanguage, clearUser } from "@/lib/storage";

interface MyPageProps {
  user: UserType;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onLogout: () => void;
}

const GRID_ITEMS = [
  { icon: <User size={20} color="#1565C0" />, bg: "#E3F2FD", key: "realName" as const },
  { icon: <Wallet size={20} color="#2E7D32" />, bg: "#E8F5E9", key: "wallet" as const },
  { icon: <Lock size={20} color="#4A148C" />, bg: "#F3E5F5", key: "paymentPassword" as const },
  { icon: <Shield size={20} color="#BF360C" />, bg: "#FBE9E7", key: "myAppeal" as const },
  { icon: <ArrowLeftRight size={20} color="#FF6F00" />, bg: "#FFF8E1", key: "transactions" as const },
  { icon: <BookOpen size={20} color="#004D40" />, bg: "#E0F2F1", key: "userGuide" as const },
  { icon: <ShoppingCart size={20} color="#1A237E" />, bg: "#E8EAF6", key: "buyingGuide" as const },
  { icon: <TrendingUp size={20} color="#880E4F" />, bg: "#FCE4EC", key: "sellingGuide" as const },
  { icon: <Settings size={20} color="#546E7A" />, bg: "#ECEFF1", key: "settings" as const },
];

export default function MyPage({ user, lang, onLangChange, onLogout }: MyPageProps) {
  const t = T[lang];
  const [copiedUID, setCopiedUID] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showLang, setShowLang] = useState(false);

  function copyUID() {
    navigator.clipboard.writeText(user.uid).catch(() => {});
    setCopiedUID(true);
    setTimeout(() => setCopiedUID(false), 2000);
  }

  function switchLang(l: Lang) {
    updateUserLanguage(l);
    onLangChange(l);
    setShowLang(false);
  }

  function handleLogout() {
    clearUser();
    onLogout();
  }

  return (
    <div style={{ paddingBottom: "90px" }}>
      {/* Header */}
      <div style={{ padding: "18px 20px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.appName}</h2>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => setShowLang(true)} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
            <Globe size={18} color="#1A1A2E" />
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#1A1A2E" }}>{lang === "en" ? "EN" : "HI"}</span>
          </button>
          <button style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
            <Settings size={18} color="#1A1A2E" />
          </button>
        </div>
      </div>

      <div style={{ padding: "0 20px" }}>
        {/* Profile Card */}
        <div className="pm-card" style={{ marginBottom: "16px", textAlign: "center", padding: "28px 20px" }}>
          <div style={{ width: "76px", height: "76px", background: "linear-gradient(135deg, #FFC107, #FF8F00)", borderRadius: "22px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", fontWeight: "800", color: "#fff", margin: "0 auto 14px", boxShadow: "0 8px 20px rgba(255,193,7,0.35)" }}>
            {user.phone.slice(-2).toUpperCase()}
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>
            +91 {user.phone.replace(/(\d{3})(\d{3})(\d{4})/, "$1***$3")}
          </h3>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "13px", color: "#9CA3AF" }}>UID: {user.uid}</span>
            <button onClick={copyUID} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px", display: "flex" }}>
              {copiedUID ? <CheckCircle size={14} color="#FFC107" /> : <Copy size={14} color="#B0B0B0" />}
            </button>
          </div>
          <span style={{ background: "#FFF8E1", color: "#FF8F00", borderRadius: "20px", padding: "4px 14px", fontSize: "12px", fontWeight: "700" }}>
            Gold Member
          </span>
        </div>

        {/* Balance Card */}
        <div style={{
          background: "linear-gradient(135deg, #1A1A2E, #2D2D54)",
          borderRadius: "20px", padding: "24px 22px", marginBottom: "16px",
          position: "relative", overflow: "hidden"
        }}>
          <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "100px", height: "100px", background: "rgba(255,193,7,0.08)", borderRadius: "50%" }} />
          <div style={{ position: "absolute", bottom: "-30px", left: "-10px", width: "120px", height: "120px", background: "rgba(255,193,7,0.05)", borderRadius: "50%" }} />
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", margin: "0 0 8px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>{t.totalBalance}</p>
          <p style={{ fontSize: "34px", fontWeight: "800", color: "#fff", margin: "0 0 16px", letterSpacing: "-0.5px" }}>₹{user.balance.toFixed(2)}</p>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={{ flex: 1, background: "#FFC107", border: "none", borderRadius: "10px", padding: "10px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#1A1A2E" }}>
              {t.reward}
            </button>
            <button style={{ flex: 1, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", padding: "10px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#fff" }}>
              {t.team}
            </button>
          </div>
        </div>

        {/* Grid Menu */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "16px" }}>
          {GRID_ITEMS.map((item) => (
            <button key={item.key} style={{ background: "#fff", border: "1px solid #F0F0F0", borderRadius: "14px", padding: "16px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#FFC107"; (e.currentTarget as HTMLButtonElement).style.background = "#FFFDF0"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#F0F0F0"; (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}
            >
              <div style={{ width: "40px", height: "40px", background: item.bg, borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {item.icon}
              </div>
              <span style={{ fontSize: "11px", fontWeight: "600", color: "#1A1A2E", textAlign: "center", lineHeight: "1.3" }}>
                {t[item.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Help Center */}
        <div className="pm-card" style={{ marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", background: "#FFF8E1", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <HelpCircle size={18} color="#FFC107" />
            </div>
            <span style={{ fontWeight: "600", color: "#1A1A2E", fontSize: "15px" }}>{t.helpCenter}</span>
          </div>
          <ChevronRight size={18} color="#BDBDBD" />
        </div>

        {/* Logout */}
        <button
          className="pm-btn-gray"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "8px", color: "#EF4444", background: "#FFF5F5" }}
          onClick={() => setShowLogout(true)}
        >
          <LogOut size={18} />
          {t.logout}
        </button>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogout && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", padding: "28px 24px 40px", width: "100%", maxWidth: "430px" }}>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <div style={{ width: "56px", height: "56px", background: "#FFF5F5", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <LogOut size={26} color="#EF4444" />
              </div>
              <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 8px" }}>{t.logout}</h3>
              <p style={{ fontSize: "14px", color: "#9CA3AF", margin: 0 }}>{t.logoutConfirm}</p>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button className="pm-btn-gray" onClick={() => setShowLogout(false)} style={{ flex: 1 }}>{t.no}</button>
              <button className="pm-btn-yellow" onClick={handleLogout} style={{ flex: 1, background: "#EF4444", color: "#fff" }}>{t.yes}</button>
            </div>
          </div>
        </div>
      )}

      {/* Language Modal */}
      {showLang && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", padding: "28px 24px 40px", width: "100%", maxWidth: "430px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.language}</h3>
              <button onClick={() => setShowLang(false)} style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "6px", cursor: "pointer", display: "flex" }}>
                <FileText size={16} color="#555" />
              </button>
            </div>
            {(["en", "hi"] as Lang[]).map((l) => (
              <button key={l} onClick={() => switchLang(l)} style={{
                width: "100%", padding: "16px", borderRadius: "14px", marginBottom: "10px",
                background: lang === l ? "#FFF8E1" : "#F5F6FA",
                border: lang === l ? "2px solid #FFC107" : "2px solid transparent",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                cursor: "pointer", transition: "all 0.2s"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "22px" }}>{l === "en" ? "🇬🇧" : "🇮🇳"}</span>
                  <span style={{ fontSize: "15px", fontWeight: "700", color: "#1A1A2E" }}>{l === "en" ? t.english : t.hindi}</span>
                </div>
                {lang === l && <CheckCircle size={18} color="#FFC107" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
