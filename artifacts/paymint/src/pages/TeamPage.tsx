import { useState } from "react";
import { Copy, CheckCircle, Users, Gift } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import type { User } from "@/lib/storage";

interface TeamPageProps {
  user: User;
  lang: Lang;
}

const DUMMY_TEAM = [
  { name: "User ****23", joined: "12 Apr 2026", level: 1, bonus: "₹200" },
  { name: "User ****87", joined: "10 Apr 2026", level: 1, bonus: "₹200" },
  { name: "User ****45", joined: "08 Apr 2026", level: 2, bonus: "₹50" },
];

export default function TeamPage({ user, lang }: TeamPageProps) {
  const t = T[lang];
  const [copied, setCopied] = useState(false);

  function copyCode() {
    navigator.clipboard.writeText(user.uid).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ paddingBottom: "90px" }}>
      {/* Header */}
      <div style={{ padding: "18px 20px 14px", background: "#fff" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.team}</h2>
      </div>

      <div style={{ padding: "0 20px" }}>
        {/* Hero Banner */}
        <div style={{
          background: "linear-gradient(135deg, #FF8F00, #FFC107)", borderRadius: "20px",
          padding: "28px 24px", marginBottom: "20px", textAlign: "center"
        }}>
          <span style={{ fontSize: "44px", display: "block", marginBottom: "12px" }}>🎁</span>
          <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#fff", margin: "0 0 8px" }}>{t.inviteEarn}</h3>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", margin: 0 }}>{t.inviteText}</p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "linear-gradient(135deg, #FFF8E1, #FFFDE7)", borderRadius: "16px", padding: "16px", flex: 1, border: "1.5px solid #FFE082", textAlign: "center" }}>
            <Users size={20} color="#FF8F00" style={{ margin: "0 auto 8px" }} />
            <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>2</p>
            <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{t.level1}</p>
          </div>
          <div style={{ background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)", borderRadius: "16px", padding: "16px", flex: 1, border: "1.5px solid #A5D6A7", textAlign: "center" }}>
            <Gift size={20} color="#2E7D32" style={{ margin: "0 auto 8px" }} />
            <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>1</p>
            <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{t.level2}</p>
          </div>
        </div>

        {/* Referral Code */}
        <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px", color: "#B0B0B0", marginBottom: "10px" }}>{t.yourCode}</p>
        <div style={{
          background: "#F5F6FA", border: "2px dashed #FFC107", borderRadius: "14px",
          padding: "20px", textAlign: "center", letterSpacing: "3px",
          fontSize: "24px", fontWeight: "800", color: "#1A1A2E", marginBottom: "12px"
        }}>
          {user.uid}
        </div>
        <button
          className={copied ? "pm-btn-gray" : "pm-btn-yellow"}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "24px" }}
          onClick={copyCode}
        >
          {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
          {copied ? t.copied : t.copyCode}
        </button>

        {/* Team Members */}
        <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px", color: "#B0B0B0", marginBottom: "10px" }}>{t.teamMembers}</p>
        <div className="pm-card" style={{ padding: "4px 16px" }}>
          {DUMMY_TEAM.map((member, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: i < DUMMY_TEAM.length - 1 ? "1px solid #F5F5F5" : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "38px", height: "38px", background: member.level === 1 ? "#FFF8E1" : "#E8F5E9", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                  {member.level === 1 ? "👤" : "👤"}
                </div>
                <div>
                  <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "13px", margin: "0 0 2px" }}>{member.name}</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF", margin: 0 }}>Joined {member.joined} · Level {member.level}</p>
                </div>
              </div>
              <span style={{ fontSize: "14px", fontWeight: "700", color: "#2E7D32" }}>{member.bonus}</span>
            </div>
          ))}
        </div>

        {/* How it Works */}
        <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px", color: "#B0B0B0", marginBottom: "10px", marginTop: "20px" }}>{t.howItWorks}</p>
        <div className="pm-card">
          {[
            { n: "1", t: "Share your code", d: "Share your UID with friends" },
            { n: "2", t: "Friend registers", d: "They sign up using your code" },
            { n: "3", t: "Both earn bonus", d: "You get ₹200 for each Level 1 friend" },
          ].map((step) => (
            <div key={step.n} style={{ display: "flex", gap: "14px", alignItems: "flex-start", marginBottom: "16px" }}>
              <div style={{ width: "32px", height: "32px", background: "#FFC107", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "14px", color: "#1A1A2E", flexShrink: 0 }}>
                {step.n}
              </div>
              <div>
                <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>{step.t}</p>
                <p style={{ fontSize: "13px", color: "#9CA3AF", margin: 0 }}>{step.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
