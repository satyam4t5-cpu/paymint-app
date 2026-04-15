import { useState, useEffect, useRef } from "react";
import {
  Home, ClipboardList, Users, User, Menu,
  Bell, ChevronRight, Copy, CheckCircle, TrendingUp,
  ArrowUpRight, ArrowDownRight, Search, Star
} from "lucide-react";

const BANNERS = [
  {
    title: "Earn Daily Rewards",
    subtitle: "Complete tasks and earn up to ₹500 daily",
    gradient: "linear-gradient(135deg, #FF8F00, #FFC107)",
    emoji: "💰",
  },
  {
    title: "Invite & Earn",
    subtitle: "Get ₹200 bonus for every friend you invite",
    gradient: "linear-gradient(135deg, #1565C0, #1E88E5)",
    emoji: "🎁",
  },
];

const DUMMY_ORDERS = [
  { id: "#ORD001", type: "Buy USDT", amount: "₹5,000", status: "completed", date: "15 Apr 2026", crypto: "100 USDT" },
  { id: "#ORD002", type: "Buy BTC", amount: "₹12,500", status: "pending", date: "14 Apr 2026", crypto: "0.002 BTC" },
  { id: "#ORD003", type: "Buy ETH", amount: "₹8,200", status: "completed", date: "13 Apr 2026", crypto: "0.15 ETH" },
  { id: "#ORD004", type: "Buy USDT", amount: "₹3,000", status: "cancelled", date: "12 Apr 2026", crypto: "60 USDT" },
  { id: "#ORD005", type: "Buy SOL", amount: "₹6,800", status: "completed", date: "11 Apr 2026", crypto: "5.2 SOL" },
];

const USER = {
  name: "Rahul Sharma",
  phone: "+91 98765 43210",
  balance: "₹24,580",
  totalEarnings: "₹3,240",
  referralCode: "PM2024RS",
  level: "Gold Member",
  avatar: "RS",
};

type TabType = "home" | "orders" | "invite" | "profile";
type ViewType = "home" | "orders" | "invite" | "profile" | "buy" | "sell";

interface HomePageProps {
  onNavigate?: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [currentView, setCurrentView] = useState<ViewType>("home");
  const [bannerIndex, setBannerIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAccount, setWithdrawAccount] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setBannerIndex((i) => (i + 1) % BANNERS.length);
    }, 2800);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function goTab(tab: TabType) {
    setActiveTab(tab);
    setCurrentView(tab);
  }

  function copyCode() {
    navigator.clipboard.writeText(USER.referralCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleWithdraw() {
    if (!withdrawAmount || !withdrawAccount) {
      alert("Please fill in all fields.");
      return;
    }
    alert(`Withdrawal request of ${withdrawAmount} submitted successfully!`);
    setWithdrawAmount("");
    setWithdrawAccount("");
  }

  const statusBadge = (status: string) => {
    if (status === "completed") return <span className="badge-green">Completed</span>;
    if (status === "pending") return <span className="badge-yellow">Pending</span>;
    return <span className="badge-red">Cancelled</span>;
  };

  return (
    <div className="mobile-container">
      {/* HOME VIEW */}
      {currentView === "home" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          {/* Top Bar */}
          <div style={{
            padding: "18px 20px 14px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "#fff"
          }}>
            <div>
              <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Good Morning,</p>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: 0, letterSpacing: "-0.3px" }}>Paymint</h2>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button style={{
                background: "#F5F6FA", border: "none", borderRadius: "10px",
                padding: "8px", cursor: "pointer", position: "relative", display: "flex"
              }}>
                <Bell size={20} color="#1A1A2E" />
                <span style={{
                  position: "absolute", top: "6px", right: "6px",
                  width: "8px", height: "8px", background: "#FFC107", borderRadius: "50%"
                }} />
              </button>
              <div style={{
                width: "38px", height: "38px", background: "#FFC107",
                borderRadius: "10px", display: "flex", alignItems: "center",
                justifyContent: "center", fontWeight: "800", fontSize: "14px", color: "#1A1A2E"
              }}>
                {USER.avatar}
              </div>
            </div>
          </div>

          {/* Banner Slider */}
          <div style={{ padding: "0 20px" }}>
            <div
              className="banner-slide"
              style={{ background: BANNERS[bannerIndex].gradient, transition: "background 0.5s ease" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", margin: "0 0 6px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px" }}>
                    Featured
                  </p>
                  <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#fff", margin: "0 0 6px", letterSpacing: "-0.3px" }}>
                    {BANNERS[bannerIndex].title}
                  </h3>
                  <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", margin: 0 }}>
                    {BANNERS[bannerIndex].subtitle}
                  </p>
                  <button style={{
                    background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)",
                    borderRadius: "20px", padding: "6px 14px", color: "#fff", fontSize: "12px",
                    fontWeight: "600", cursor: "pointer", marginTop: "12px"
                  }}>
                    Learn More
                  </button>
                </div>
                <span style={{ fontSize: "48px", opacity: 0.9 }}>{BANNERS[bannerIndex].emoji}</span>
              </div>
            </div>
            <div className="banner-dots">
              {BANNERS.map((_, i) => (
                <div
                  key={i}
                  className={`banner-dot${i === bannerIndex ? " active" : ""}`}
                  onClick={() => setBannerIndex(i)}
                  style={{ cursor: "pointer" }}
                />
              ))}
            </div>
          </div>

          {/* Balance Cards */}
          <div style={{ padding: "20px 20px 0", display: "flex", gap: "12px" }}>
            <div className="info-card">
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                <TrendingUp size={14} color="#FF8F00" />
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#FF8F00", textTransform: "uppercase", letterSpacing: "0.5px" }}>Balance</span>
              </div>
              <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{USER.balance}</p>
              <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "2px 0 0" }}>Available</p>
            </div>
            <div className="info-card" style={{ background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)", borderColor: "#A5D6A7" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                <Star size={14} color="#2E7D32" />
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#2E7D32", textTransform: "uppercase", letterSpacing: "0.5px" }}>Earnings</span>
              </div>
              <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{USER.totalEarnings}</p>
              <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "2px 0 0" }}>Total Earned</p>
            </div>
          </div>

          {/* Buy & Sell */}
          <div style={{ padding: "20px 20px 0" }}>
            <p className="section-label">Quick Actions</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                className="pm-btn-yellow"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                onClick={() => setCurrentView("buy")}
              >
                <ArrowDownRight size={18} />
                Buy
              </button>
              <button
                className="pm-btn-gray"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                onClick={() => setCurrentView("sell")}
              >
                <ArrowUpRight size={18} />
                Sell
              </button>
            </div>
          </div>

          {/* Recent Orders */}
          <div style={{ padding: "20px 20px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <p className="section-label" style={{ margin: 0 }}>Recent Orders</p>
              <span
                style={{ fontSize: "13px", color: "#FFC107", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}
                onClick={() => goTab("orders")}
              >
                View All <ChevronRight size={14} />
              </span>
            </div>
            <div className="pm-card" style={{ padding: "4px 16px" }}>
              {DUMMY_ORDERS.slice(0, 3).map((o) => (
                <div className="order-item" key={o.id}>
                  <div>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>{o.type}</p>
                    <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{o.id} · {o.date}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 4px" }}>{o.amount}</p>
                    {statusBadge(o.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BUY VIEW */}
      {currentView === "buy" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          <div style={{ padding: "18px 20px 14px", display: "flex", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setCurrentView("home")} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
              <ArrowDownRight size={20} color="#1A1A2E" />
            </button>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Buy Orders</h2>
          </div>

          <div style={{ padding: "0 20px" }}>
            <div style={{ position: "relative", marginBottom: "16px" }}>
              <Search size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
              <input className="pm-input" placeholder="Search orders..." style={{ paddingLeft: "40px" }} />
            </div>

            <div className="pm-card" style={{ padding: "4px 16px" }}>
              {DUMMY_ORDERS.map((o) => (
                <div className="order-item" key={o.id}>
                  <div>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>{o.type}</p>
                    <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 2px" }}>{o.crypto}</p>
                    <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{o.id} · {o.date}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "15px", margin: "0 0 4px" }}>{o.amount}</p>
                    {statusBadge(o.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SELL / WITHDRAW VIEW */}
      {currentView === "sell" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          <div style={{ padding: "18px 20px 14px", display: "flex", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setCurrentView("home")} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
              <ArrowUpRight size={20} color="#1A1A2E" />
            </button>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Withdraw</h2>
          </div>

          <div style={{ padding: "0 20px" }}>
            <div className="pm-card" style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 4px" }}>Available Balance</p>
              <p style={{ fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{USER.balance}</p>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Withdraw Amount</label>
              <input
                className="pm-input"
                type="number"
                placeholder="Enter amount (₹)"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>Bank Account / UPI ID</label>
              <input
                className="pm-input"
                type="text"
                placeholder="Enter bank account or UPI ID"
                value={withdrawAccount}
                onChange={(e) => setWithdrawAccount(e.target.value)}
              />
            </div>

            <button className="pm-btn-yellow" onClick={handleWithdraw}>
              Request Withdrawal
            </button>

            <div style={{ marginTop: "16px", padding: "14px", background: "#FFF8E1", borderRadius: "12px" }}>
              <p style={{ fontSize: "13px", color: "#F57F17", fontWeight: "600", margin: "0 0 4px" }}>Processing Time</p>
              <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Withdrawals are processed within 1-3 business days</p>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS VIEW */}
      {currentView === "orders" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          <div style={{ padding: "18px 20px 14px" }}>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Order History</h2>
          </div>

          <div style={{ padding: "0 20px" }}>
            <div style={{ position: "relative", marginBottom: "16px" }}>
              <Search size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
              <input className="pm-input" placeholder="Search orders..." style={{ paddingLeft: "40px" }} />
            </div>

            <div className="pm-card" style={{ padding: "4px 16px" }}>
              {DUMMY_ORDERS.map((o) => (
                <div className="order-item" key={o.id}>
                  <div>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>{o.type}</p>
                    <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 2px" }}>{o.crypto}</p>
                    <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>{o.id} · {o.date}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "15px", margin: "0 0 4px" }}>{o.amount}</p>
                    {statusBadge(o.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INVITE VIEW */}
      {currentView === "invite" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          <div style={{ padding: "18px 20px 14px" }}>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Invite Friends</h2>
          </div>

          <div style={{ padding: "0 20px" }}>
            {/* Hero Banner */}
            <div style={{
              background: "linear-gradient(135deg, #FF8F00, #FFC107)",
              borderRadius: "20px", padding: "28px 24px", marginBottom: "24px", textAlign: "center"
            }}>
              <span style={{ fontSize: "48px", display: "block", marginBottom: "12px" }}>🎁</span>
              <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#fff", margin: "0 0 8px" }}>Invite & Earn ₹200</h3>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", margin: 0 }}>
                Share your code and earn ₹200 for every friend who joins
              </p>
            </div>

            <p className="section-label">Your Referral Code</p>
            <div className="ref-code-box" style={{ marginBottom: "12px" }}>
              {USER.referralCode}
            </div>

            <button
              className={copied ? "pm-btn-gray" : "pm-btn-yellow"}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "24px" }}
              onClick={copyCode}
            >
              {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
              {copied ? "Copied!" : "Copy Code"}
            </button>

            <div className="pm-card">
              <p className="section-label">How it works</p>
              {[
                { n: "1", t: "Share your code", d: "Share your referral code with friends" },
                { n: "2", t: "Friend registers", d: "They sign up using your referral code" },
                { n: "3", t: "Both earn ₹200", d: "You and your friend get ₹200 each" },
              ].map((step) => (
                <div key={step.n} style={{ display: "flex", gap: "14px", alignItems: "flex-start", marginBottom: "16px" }}>
                  <div style={{
                    width: "32px", height: "32px", background: "#FFC107", borderRadius: "10px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: "800", fontSize: "14px", color: "#1A1A2E", flexShrink: 0
                  }}>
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
      )}

      {/* PROFILE VIEW */}
      {currentView === "profile" && (
        <div className="page-transition" style={{ paddingBottom: "90px" }}>
          <div style={{ padding: "18px 20px 14px" }}>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>My Profile</h2>
          </div>

          <div style={{ padding: "0 20px" }}>
            {/* Avatar Card */}
            <div className="pm-card" style={{ textAlign: "center", marginBottom: "16px", padding: "28px 20px" }}>
              <div style={{
                width: "72px", height: "72px", background: "#FFC107",
                borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: "0 auto 14px"
              }}>
                {USER.avatar}
              </div>
              <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>{USER.name}</h3>
              <p style={{ fontSize: "14px", color: "#9CA3AF", margin: "0 0 12px" }}>{USER.phone}</p>
              <span style={{
                background: "#FFF8E1", color: "#FF8F00", borderRadius: "20px",
                padding: "4px 14px", fontSize: "12px", fontWeight: "700"
              }}>
                {USER.level}
              </span>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <div className="info-card" style={{ textAlign: "center" }}>
                <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>{USER.balance}</p>
                <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Balance</p>
              </div>
              <div className="info-card" style={{ textAlign: "center", background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)", borderColor: "#A5D6A7" }}>
                <p style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 4px" }}>{USER.totalEarnings}</p>
                <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Earnings</p>
              </div>
            </div>

            {/* Menu Items */}
            {[
              { label: "Order History", icon: <ClipboardList size={18} />, action: () => goTab("orders") },
              { label: "Invite Friends", icon: <Users size={18} />, action: () => goTab("invite") },
              { label: "Help Center", icon: <Menu size={18} />, action: () => {} },
            ].map((item, i) => (
              <div
                key={i}
                className="pm-card"
                style={{ marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
                onClick={item.action}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "38px", height: "38px", background: "#FFF8E1", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFC107" }}>
                    {item.icon}
                  </div>
                  <span style={{ fontWeight: "600", color: "#1A1A2E", fontSize: "15px" }}>{item.label}</span>
                </div>
                <ChevronRight size={18} color="#BDBDBD" />
              </div>
            ))}

            <button
              className="pm-btn-gray"
              style={{ marginTop: "8px" }}
              onClick={() => onNavigate?.("login")}
            >
              Log Out
            </button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bottom-nav">
        {([
          { tab: "home" as TabType, icon: <Home size={22} />, label: "Home" },
          { tab: "orders" as TabType, icon: <ClipboardList size={22} />, label: "Orders" },
          { tab: "invite" as TabType, icon: <Users size={22} />, label: "Invite" },
          { tab: "profile" as TabType, icon: <User size={22} />, label: "My Page" },
          { tab: "home" as TabType, icon: <Menu size={22} />, label: "More", isMenu: true },
        ]).map((item, i) => (
          <div
            key={i}
            className={`nav-item${activeTab === item.tab && !item.isMenu ? " active" : ""}`}
            onClick={() => {
              if (!item.isMenu) goTab(item.tab);
            }}
          >
            <div className="nav-icon">{item.icon}</div>
            <span className="nav-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
