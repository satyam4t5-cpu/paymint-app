import { useState, useEffect, useRef } from "react";
import { ChevronRight, ShoppingCart, ArrowUpRight, Clock } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { dbGetUserOrders } from "@/lib/supabase";
import type { DbOrder } from "@/lib/supabase";
import type { User } from "@/lib/storage";

const BANNERS = [
  { img: "https://i.ibb.co/nMYLxbKq/Screenshot-20260418-184023-Chat-GPT.jpg" },
  { img: "https://i.ibb.co/DPDcXtkk/Screenshot-20260418-184028-Chat-GPT.jpg" },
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
  const [pendingOrders, setPendingOrders] = useState<DbOrder[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => setBannerIdx((i) => (i + 1) % BANNERS.length), 3000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  useEffect(() => {
    dbGetUserOrders(user.phone).then(({ orders }) => {
      setPendingOrders(orders.filter((o) => o.status === "pending"));
    });
  }, [user.phone]);

  return (
    <div style={{ paddingBottom: "90px", background: "#F5F6FA", minHeight: "100vh" }}>
      {/* Top Bar — Clean */}
      <div style={{ padding: "18px 18px 14px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", background: "#FFC107", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "15px", color: "#1A1A2E" }}>P</div>
          <h2 style={{ fontSize: "20px", fontWeight: "900", color: "#1A1A2E", margin: 0, letterSpacing: "-0.5px" }}>{t.appName}</h2>
        </div>
      </div>

      {/* Banner Slider */}
      <div style={{ padding: "12px 14px 0" }}>
        <div style={{ borderRadius: "18px", overflow: "hidden", background: "#E0E0E0" }}>
          {BANNERS.map((b, i) => (
            <div key={i} style={{ display: i === bannerIdx ? "block" : "none", width: "100%" }}>
              <img
                src={b.img}
                alt={`Banner ${i + 1}`}
                style={{ width: "100%", display: "block", borderRadius: "18px", objectFit: "cover", minHeight: "130px" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "9px" }}>
          {BANNERS.map((_, i) => (
            <div key={i} onClick={() => setBannerIdx(i)} style={{ cursor: "pointer", width: i === bannerIdx ? "18px" : "6px", height: "6px", borderRadius: i === bannerIdx ? "3px" : "50%", background: i === bannerIdx ? "#FFC107" : "#CCC", transition: "all 0.3s" }} />
          ))}
        </div>
      </div>

      {/* Buy & Sell Buttons */}
      <div style={{ padding: "14px 14px 0", display: "flex", gap: "12px" }}>
        <button
          onClick={onBuy}
          style={{
            flex: 1, background: "#FFC107", border: "none", borderRadius: "16px",
            padding: "16px 12px", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
            boxShadow: "0 6px 20px rgba(255,193,7,0.35)", transition: "all 0.18s"
          }}
          onTouchStart={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.97)"; }}
          onTouchEnd={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
        >
          <div style={{ width: "38px", height: "38px", background: "rgba(26,26,46,0.12)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShoppingCart size={20} color="#1A1A2E" />
          </div>
          <span style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E" }}>{t.buy}</span>
          <span style={{ fontSize: "10px", color: "rgba(26,26,46,0.5)", fontWeight: "600" }}>5.5% Reward</span>
        </button>

        <button
          onClick={onSell}
          style={{
            flex: 1, background: "#fff", border: "2px solid #F0F0F0", borderRadius: "16px",
            padding: "16px 12px", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.06)", transition: "all 0.18s"
          }}
          onTouchStart={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.97)"; }}
          onTouchEnd={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
        >
          <div style={{ width: "38px", height: "38px", background: "#FFF8E1", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ArrowUpRight size={20} color="#FF8F00" />
          </div>
          <span style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E" }}>{t.sell}</span>
          <span style={{ fontSize: "10px", color: "#B0B0B0", fontWeight: "600" }}>Withdraw</span>
        </button>
      </div>

      {/* Pending Orders */}
      {pendingOrders.length > 0 && (
        <div style={{ padding: "14px 14px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <p style={{ fontSize: "12px", fontWeight: "700", color: "#9CA3AF", margin: 0, textTransform: "uppercase", letterSpacing: "0.8px" }}>Pending Orders</p>
            <span onClick={onOrders} style={{ fontSize: "12px", color: "#FFC107", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={13} />
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {pendingOrders.slice(0, 3).map((o) => (
              <div key={o.order_id} style={{ background: "#fff", borderRadius: "14px", padding: "13px 15px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                  <div style={{ width: "36px", height: "36px", background: "#FFF8E1", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Clock size={16} color="#F59E0B" />
                  </div>
                  <div>
                    <p style={{ fontSize: "13px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 2px" }}>Buy Order</p>
                    <p style={{ fontSize: "10px", color: "#B0B0B0", margin: 0 }}>{o.order_id} · {o.date}</p>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 3px" }}>₹{o.amount}</p>
                  <span style={{ fontSize: "10px", fontWeight: "700", color: "#F59E0B", background: "#FFFBEB", borderRadius: "5px", padding: "2px 7px" }}>PENDING</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Guide */}
      <div style={{ padding: "14px 14px 0" }}>
        <div style={{ background: "#fff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <span style={{ fontSize: "16px" }}>📋</span>
            <h4 style={{ fontSize: "13px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>User Guide & Safety Tips</h4>
          </div>

          {[
            { color: "#16A34A", label: "How to Buy", tips: ["Select order amount from Buy section", "Choose your UPI payment method", "Complete payment using your UPI app", "Enter the correct UTR (transaction ID)", "Upload a valid payment screenshot", "Submit and wait for confirmation"] },
            { color: "#F59E0B", label: "Important Guidelines", tips: ["Always enter the correct UTR number", "Upload a clear and valid screenshot", "Complete your order within the time limit", "Do not leave the process incomplete"] },
            { color: "#EF4444", label: "Security Warning", tips: ["Never share your password with anyone", "Never share OTP with anyone", "Our support will NEVER ask for your password", "If anyone asks for password, it is a fraud"] },
            { color: "#7C3AED", label: "Fraud Protection", tips: ["Do not trust unknown calls or messages", "Only use official app support", "Avoid dealing outside the platform"] },
          ].map((section) => (
            <div key={section.label} style={{ marginBottom: "12px" }}>
              <p style={{ fontSize: "11px", fontWeight: "700", color: section.color, margin: "0 0 5px", display: "flex", alignItems: "center", gap: "5px" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: section.color, display: "inline-block", flexShrink: 0 }} />
                {section.label}
              </p>
              {section.tips.map((tip, i) => (
                <p key={i} style={{ fontSize: "11px", color: "#666", margin: "0 0 3px", paddingLeft: "12px", lineHeight: "1.5" }}>• {tip}</p>
              ))}
            </div>
          ))}

          <div style={{ background: "#FFF8E1", borderRadius: "9px", padding: "9px 11px", display: "flex", alignItems: "flex-start", gap: "7px" }}>
            <span style={{ fontSize: "13px" }}>💡</span>
            <p style={{ fontSize: "11px", color: "#FF8F00", fontWeight: "600", margin: 0, lineHeight: "1.5" }}>
              Complete your order quickly to avoid timeout and ensure faster approval.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
