import { useState, useRef } from "react";
import { Copy, CheckCircle, Globe, LogOut, ChevronRight, Camera, Edit2, X } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import type { User as UserType } from "@/lib/storage";
import { updateUserLanguage, clearUser } from "@/lib/storage";

interface MyPageProps {
  user: UserType;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onLogout: () => void;
  onTransactions: () => void;
}

const GRID_ITEMS = [
  { emoji: "💰", bg: "#E8F5E9", label: "Wallet", key: "wallet" },
  { emoji: "🔔", bg: "#FBE9E7", label: "My Appeal", key: "appeal" },
  { emoji: "📋", bg: "#FFF8E1", label: "Transactions", key: "transactions" },
  { emoji: "📖", bg: "#E8EAF6", label: "Buying Guide", key: "buyGuide" },
  { emoji: "📈", bg: "#FCE4EC", label: "Selling Guide", key: "sellGuide" },
  { emoji: "⚙️", bg: "#ECEFF1", label: "Settings", key: "settings" },
];

export default function MyPage({ user, lang, onLangChange, onLogout, onTransactions }: MyPageProps) {
  const t = T[lang];
  const [copiedUID, setCopiedUID] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(() => localStorage.getItem("paymint_avatar"));
  const [nickname, setNickname] = useState(() => localStorage.getItem("paymint_nickname") || "");
  const [editingNick, setEditingNick] = useState(false);
  const [nickInput, setNickInput] = useState("");
  const avatarRef = useRef<HTMLInputElement>(null);

  function copyUID() {
    navigator.clipboard.writeText(user.uid).catch(() => {});
    setCopiedUID(true);
    setTimeout(() => setCopiedUID(false), 2000);
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      setAvatar(url);
      localStorage.setItem("paymint_avatar", url);
    };
    reader.readAsDataURL(file);
  }

  function saveNickname() {
    const n = nickInput.trim();
    setNickname(n);
    localStorage.setItem("paymint_nickname", n);
    setEditingNick(false);
  }

  function startEditNick() {
    setNickInput(nickname);
    setEditingNick(true);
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

  function handleGridClick(key: string) {
    if (key === "transactions") onTransactions();
  }

  const displayName = nickname || `+91 ${user.phone}`;

  return (
    <div style={{ paddingBottom: "90px", background: "#F5F6FA", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderBottom: "1px solid #F0F0F0" }}>
        <h2 style={{ fontSize: "19px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.appName}</h2>
        <button
          onClick={() => setShowLang(true)}
          style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
        >
          <Globe size={15} color="#1A1A2E" />
          <span style={{ fontSize: "12px", fontWeight: "700", color: "#1A1A2E" }}>{lang === "en" ? "EN" : "HI"}</span>
        </button>
      </div>

      <div style={{ padding: "14px 16px 0" }}>

        {/* PROFILE CARD — Compact Row */}
        <div style={{ background: "#fff", borderRadius: "16px", padding: "14px 16px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          {/* Avatar */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div
              onClick={() => avatarRef.current?.click()}
              style={{
                width: "54px", height: "54px", borderRadius: "14px",
                background: avatar ? "transparent" : "linear-gradient(135deg,#FFC107,#FF8F00)",
                overflow: "hidden", cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", border: "2px solid #FFE082"
              }}
            >
              {avatar
                ? <img src={avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: "20px", fontWeight: "900", color: "#fff" }}>{user.phone.slice(-1)}</span>}
            </div>
            <div style={{ position: "absolute", bottom: "-3px", right: "-3px", background: "#FFC107", borderRadius: "50%", width: "18px", height: "18px", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}>
              <Camera size={9} color="#1A1A2E" />
            </div>
            <input ref={avatarRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange} />
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {editingNick ? (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                <input
                  value={nickInput}
                  onChange={(e) => setNickInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveNickname()}
                  style={{ flex: 1, fontSize: "13px", fontWeight: "600", border: "1.5px solid #FFC107", borderRadius: "8px", padding: "4px 8px", outline: "none", color: "#1A1A2E", minWidth: 0 }}
                  autoFocus
                  placeholder="Set nickname..."
                  maxLength={20}
                />
                <button onClick={saveNickname} style={{ background: "#FFC107", border: "none", borderRadius: "7px", padding: "4px 10px", fontSize: "11px", fontWeight: "700", cursor: "pointer", flexShrink: 0 }}>Save</button>
                <button onClick={() => setEditingNick(false)} style={{ background: "#F0F0F0", border: "none", borderRadius: "7px", padding: "5px 7px", cursor: "pointer", flexShrink: 0, display: "flex" }}>
                  <X size={11} color="#888" />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                <span style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</span>
                <button onClick={startEditNick} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px", display: "flex", flexShrink: 0 }}>
                  <Edit2 size={12} color="#C0C0C0" />
                </button>
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span style={{ fontSize: "11px", color: "#B0B0B0" }}>UID: {user.uid}</span>
              <button onClick={copyUID} style={{ background: "none", border: "none", cursor: "pointer", padding: "1px", display: "flex" }}>
                {copiedUID ? <CheckCircle size={11} color="#FFC107" /> : <Copy size={11} color="#CCC" />}
              </button>
            </div>
            {nickname && (
              <span style={{ fontSize: "11px", color: "#B0B0B0" }}>+91 {user.phone}</span>
            )}
          </div>
        </div>

        {/* BALANCE CARD — Compact */}
        <div style={{
          background: "linear-gradient(135deg, #1A1A2E, #2D2D54)",
          borderRadius: "16px", padding: "14px 16px", marginBottom: "10px",
          position: "relative", overflow: "hidden"
        }}>
          <div style={{ position: "absolute", top: "-12px", right: "-12px", width: "70px", height: "70px", background: "rgba(255,193,7,0.07)", borderRadius: "50%" }} />
          <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", margin: "0 0 3px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>{t.totalBalance}</p>
          <p style={{ fontSize: "22px", fontWeight: "800", color: "#fff", margin: "0 0 10px", letterSpacing: "-0.3px" }}>₹{user.balance.toFixed(2)}</p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button style={{ flex: 1, background: "#FFC107", border: "none", borderRadius: "8px", padding: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px", color: "#1A1A2E" }}>{t.reward}</button>
            <button style={{ flex: 1, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", padding: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px", color: "#fff" }}>{t.team}</button>
          </div>
        </div>

        {/* GRID MENU */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "9px", marginBottom: "10px" }}>
          {GRID_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => handleGridClick(item.key)}
              style={{
                background: "#fff", border: "1.5px solid #F0F0F0", borderRadius: "14px",
                padding: "13px 6px", display: "flex", flexDirection: "column",
                alignItems: "center", gap: "7px", cursor: "pointer", transition: "all 0.18s"
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#FFC107"; (e.currentTarget as HTMLButtonElement).style.background = "#FFFDF0"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#F0F0F0"; (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}
            >
              <div style={{ width: "34px", height: "34px", background: item.bg, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                {item.emoji}
              </div>
              <span style={{ fontSize: "10px", fontWeight: "600", color: "#1A1A2E", textAlign: "center", lineHeight: "1.3" }}>{item.label}</span>
            </button>
          ))}
        </div>

        {/* HELP CENTER ROW */}
        <div style={{ background: "#fff", borderRadius: "14px", padding: "12px 14px", marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", background: "#FFF8E1", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>❓</div>
            <span style={{ fontWeight: "600", color: "#1A1A2E", fontSize: "13px" }}>{t.helpCenter}</span>
          </div>
          <ChevronRight size={15} color="#BDBDBD" />
        </div>

        {/* LOGOUT — Centered */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
          <button
            onClick={() => setShowLogout(true)}
            style={{
              background: "#FFF5F5", border: "1.5px solid #FECACA", borderRadius: "12px",
              padding: "11px 44px", cursor: "pointer", display: "flex", alignItems: "center",
              gap: "8px", color: "#EF4444", fontWeight: "700", fontSize: "14px", transition: "all 0.2s"
            }}
          >
            <LogOut size={16} />
            {t.logout}
          </button>
        </div>
      </div>

      {/* LOGOUT MODAL — Centered Overlay */}
      {showLogout && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(5px)", padding: "24px" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowLogout(false); }}
        >
          <div style={{ background: "#fff", borderRadius: "22px", padding: "28px 24px", width: "100%", maxWidth: "310px", boxShadow: "0 24px 60px rgba(0,0,0,0.18)", animation: "fadeUp 0.2s ease" }}>
            <div style={{ textAlign: "center", marginBottom: "22px" }}>
              <div style={{ width: "50px", height: "50px", background: "#FFF5F5", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <LogOut size={22} color="#EF4444" />
              </div>
              <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 7px" }}>Logout?</h3>
              <p style={{ fontSize: "13px", color: "#9CA3AF", margin: 0, lineHeight: "1.5" }}>Are you sure you want to logout?</p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setShowLogout(false)}
                style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "11px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#555" }}
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                style={{ flex: 1, background: "#EF4444", border: "none", borderRadius: "11px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#fff" }}
              >
                Confirm Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LANGUAGE MODAL */}
      {showLang && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowLang(false); }}
        >
          <div style={{ background: "#fff", borderRadius: "22px 22px 0 0", padding: "22px 20px 36px", width: "100%", maxWidth: "430px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.language}</h3>
              <button onClick={() => setShowLang(false)} style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", fontSize: "12px", fontWeight: "700", color: "#555" }}>Close</button>
            </div>
            {(["en", "hi"] as Lang[]).map((l) => (
              <button key={l} onClick={() => switchLang(l)} style={{
                width: "100%", padding: "13px 14px", borderRadius: "12px", marginBottom: "9px",
                background: lang === l ? "#FFF8E1" : "#F5F6FA",
                border: lang === l ? "2px solid #FFC107" : "2px solid transparent",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                cursor: "pointer", transition: "all 0.2s"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "20px" }}>{l === "en" ? "🇬🇧" : "🇮🇳"}</span>
                  <span style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E" }}>{l === "en" ? t.english : t.hindi}</span>
                </div>
                {lang === l && <CheckCircle size={16} color="#FFC107" />}
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
