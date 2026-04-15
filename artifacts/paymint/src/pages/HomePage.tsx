import { useState, useEffect, useRef } from "react";
import { Bell, TrendingUp, Star, ArrowDownRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { getOrders } from "@/lib/storage";
import type { User } from "@/lib/storage";

const BANNERS = [
  { gradientFrom: "#FF8F00", gradientTo: "#FFC107", emoji: "💰", titleKey: "earnDaily" as const, subKey: "earnDailySub" as const },
  { gradientFrom: "#1565C0", gradientTo: "#1E88E5", emoji: "🎁", titleKey: "inviteEarn" as const, subKey: "inviteEarnSub" as const },
];

interface HomePageProps {
  user: User;
  lang: Lang;
  onBuy: () => void;
  onSell: () => void;
  onOrders: () => void;
}

export default function HomePage({ user, lang, onBuy, onSell, onOrders }: HomePageProps) {
  const t = T[lang];
  const [bannerIdx, setBannerIdx] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const orders = getOrders().slice(0, 3);

  useEffect(() => {
    intervalRef.current = setInterval(() => setBannerIdx((i) => (i + 1) % BANNERS.length), 2000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const b = BANNERS[bannerIdx];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = { pending: "badge-yellow", success: "badge-green", cancelled: "badge-red" };
    const labelMap: Record<string, string> = { pending: t.pending, success: t.success, cancelled: t.cancelled };
    return <span className={map[status] || "badge-yellow"}>{labelMap[status] || status}</span>;
  };

  return (
    <div style={{ paddingBottom: "90px" }}>
      {/* Top Bar */}
      <div style={{ padding: "18px 20px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff" }}>
        <div>
          <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Welcome back,</p>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: 0, letterSpacing: "-0.3px" }}>{t.appName}</h2>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", position: "relative", display: "flex" }}>
            <Bell size={20} color="#1A1A2E" />
            <span style={{ position: "absolute", top: "6px", right: "6px", width: "8px", height: "8px", background: "#FFC107", borderRadius: "50%" }} />
          </button>
          <div style={{ width: "38px", height: "38px", background: "#FFC107", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "14px", color: "#1A1A2E" }}>
            {user.phone.slice(-2)}
          </div>
        </div>
      </div>

      {/* Banner */}
      <div style={{ padding: "0 20px" }}>
        <div style={{ background: `linear-gradient(135deg, ${b.gradientFrom}, ${b.gradientTo})`, borderRadius: "18px", padding: "24px 20px", minHeight: "140px", display: "flex", flexDirection: "column", justifyContent: "center", transition: "background 0.6s ease", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", margin: "0 0 6px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px" }}>Featured</p>
              <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#fff", margin: "0 0 6px", letterSpacing: "-0.3px" }}>{t[b.titleKey]}</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", margin: 0 }}>{t[b.subKey]}</p>
            </div>
            <span style={{ fontSize: "52px", opacity: 0.9 }}>{b.emoji}</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "10px" }}>
          {BANNERS.map((_, i) => (
            <div key={i} onClick={() => setBannerIdx(i)} style={{ cursor: "pointer", width: i === bannerIdx ? "18px" : "6px", height: "6px", borderRadius: i === bannerIdx ? "3px" : "50%", background: i === bannerIdx ? "#FFC107" : "#DDD", transition: "all 0.3s" }} />
          ))}
        </div>
      </div>

      {/* Balance Cards */}
      <div style={{ padding: "18px 20px 0", display: "flex", gap: "12px" }}>
        <div style={{ background: "linear-gradient(135deg, #FFF8E1, #FFFDE7)", borderRadius: "16px", padding: "16px", flex: 1, border: "1.5px solid #FFE082" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
            <TrendingUp size={14} color="#FF8F00" />
            <span style={{ fontSize: "11px", fontWeight: "600", color: "#FF8F00", textTransform: "uppercase", letterSpacing: "0.5px" }}>{t.balance}</span>
          </div>
          <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>₹{user.balance.toFixed(2)}</p>
          <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "2px 0 0" }}>Available</p>
        </div>
        <div style={{ background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)", borderRadius: "16px", padding: "16px", flex: 1, border: "1.5px solid #A5D6A7" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
            <Star size={14} color="#2E7D32" />
            <span style={{ fontSize: "11px", fontWeight: "600", color: "#2E7D32", textTransform: "uppercase", letterSpacing: "0.5px" }}>{t.totalEarnings}</span>
          </div>
          <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>₹0.00</p>
          <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "2px 0 0" }}>Total Earned</p>
        </div>
      </div>

      {/* Buy & Sell */}
      <div style={{ padding: "18px 20px 0" }}>
        <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px", color: "#B0B0B0", marginBottom: "12px" }}>Quick Actions</p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button className="pm-btn-yellow" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }} onClick={onBuy}>
            <ArrowDownRight size={18} />
            {t.buy}
          </button>
          <button className="pm-btn-gray" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }} onClick={onSell}>
            <ArrowUpRight size={18} />
            {t.sell}
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div style={{ padding: "18px 20px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px", color: "#B0B0B0", margin: 0 }}>{t.orderHistory}</p>
            <span onClick={onOrders} style={{ fontSize: "13px", color: "#FFC107", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={14} />
            </span>
          </div>
          <div className="pm-card" style={{ padding: "4px 16px" }}>
            {orders.map((o) => (
              <div key={o.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid #F5F5F5" }}>
                <div>
                  <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>{t.buy} Order</p>
                  <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{o.id} · {o.date}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 4px" }}>₹{o.amount}</p>
                  {statusBadge(o.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
