import { useState, useEffect } from "react";
import { Home, ClipboardList, Users, User } from "lucide-react";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import AdminDashboard from "@/pages/AdminDashboard";
import HomePage from "@/pages/HomePage";
import BuyPage from "@/pages/BuyPage";
import OrderPage from "@/pages/OrderPage";
import TeamPage from "@/pages/TeamPage";
import MyPage from "@/pages/MyPage";
import TransactionPage from "@/pages/TransactionPage";
import CollectionPage from "@/pages/CollectionPage";
import { getUser } from "@/lib/storage";
import type { User as UserType } from "@/lib/storage";
import { T, Lang } from "@/lib/translations";

type Page = "login" | "register" | "forgot" | "app" | "admin-login" | "admin";
type Tab = "home" | "order" | "team" | "my";
type SubView = "buy" | "sell" | "transactions" | "collection" | null;

export default function App() {
  const [page, setPage] = useState<Page>("login");
  const [user, setUser] = useState<UserType | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [subView, setSubView] = useState<SubView>(null);
  const [ordersKey, setOrdersKey] = useState(0);

  useEffect(() => {
    if (localStorage.getItem("paymint_admin") === "1") {
      setPage("admin");
      return;
    }
    const stored = getUser();
    if (stored) {
      setUser(stored);
      setLang(stored.language ?? "en");
      setPage("app");
    }
    if (window.location.hash === "#admin") {
      setPage("admin-login");
    }
  }, []);

  function handleLogin(u: UserType) {
    setUser(u);
    setLang(u.language ?? "en");
    setPage("app");
  }

  function handleLogout() {
    setUser(null);
    setPage("login");
    setActiveTab("home");
    setSubView(null);
  }

  function handleLangChange(l: Lang) {
    setLang(l);
    if (user) setUser({ ...user, language: l });
  }

  function handleNavigate(p: string) {
    if (p === "login") setPage("login");
    else if (p === "register") setPage("register");
    else if (p === "forgot") setPage("forgot");
    else if (p === "admin") setPage("admin-login");
  }

  const t = T[lang];

  const TABS: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: "home", icon: <Home size={22} />, label: t.home },
    { id: "order", icon: <ClipboardList size={22} />, label: t.order },
    { id: "team", icon: <Users size={22} />, label: t.team },
    { id: "my", icon: <User size={22} />, label: t.my },
  ];

  if (page === "admin-login") return <AdminLoginPage onLogin={() => setPage("admin")} />;
  if (page === "admin") {
    if (localStorage.getItem("paymint_admin") !== "1") { setPage("admin-login"); return null; }
    return <AdminDashboard onLogout={() => setPage("login")} />;
  }
  if (page === "login") return <LoginPage onLogin={handleLogin} onNavigate={handleNavigate} />;
  if (page === "register") return <RegisterPage onLogin={handleLogin} onNavigate={handleNavigate} />;
  if (page === "forgot") return <ForgotPasswordPage onBack={() => setPage("login")} />;
  if (!user) return null;

  return (
    <div style={{ background: "#F5F6FA", minHeight: "100vh" }}>
      <div className="mobile-container">

        {/* Sub-views */}
        {subView === "buy" && (
          <BuyPage lang={lang} onBack={() => { setSubView(null); setOrdersKey((k) => k + 1); }} onOrdersRefresh={() => setOrdersKey((k) => k + 1)} />
        )}

        {subView === "transactions" && (
          <TransactionPage onBack={() => setSubView(null)} />
        )}

        {subView === "collection" && (
          <CollectionPage userPhone={user.phone} onBack={() => setSubView(null)} />
        )}

        {subView === "sell" && (
          <div style={{ paddingBottom: "90px" }}>
            <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderBottom: "1px solid #F0F0F0" }}>
              <button onClick={() => setSubView(null)} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
                <Home size={20} color="#1A1A2E" />
              </button>
              <h2 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Withdraw</h2>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <div style={{ background: "linear-gradient(135deg,#1A1A2E,#2D2D54)", borderRadius: "16px", padding: "16px", marginBottom: "14px" }}>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", margin: "0 0 4px" }}>Available Balance</p>
                <p style={{ fontSize: "26px", fontWeight: "800", color: "#fff", margin: 0 }}>₹{user.balance.toFixed(2)}</p>
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Withdraw Amount</label>
                <input className="pm-input" type="number" placeholder="Enter amount (₹)" />
              </div>
              <div style={{ marginBottom: "22px" }}>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Bank Account / UPI ID</label>
                <input className="pm-input" type="text" placeholder="Enter bank account or UPI ID" />
              </div>
              <button className="pm-btn-yellow">Request Withdrawal</button>
              <div style={{ marginTop: "12px", padding: "12px", background: "#FFF8E1", borderRadius: "12px" }}>
                <p style={{ fontSize: "12px", color: "#F57F17", fontWeight: "600", margin: "0 0 3px" }}>Processing Time</p>
                <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Withdrawals processed within 1-3 business days</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Tab Views */}
        {subView === null && (
          <>
            {activeTab === "home" && <HomePage user={user} lang={lang} onBuy={() => setSubView("buy")} onSell={() => setSubView("sell")} onOrders={() => setActiveTab("order")} />}
            {activeTab === "order" && <OrderPage lang={lang} refreshKey={ordersKey} userPhone={user.phone} />}
            {activeTab === "team" && <TeamPage user={user} lang={lang} />}
            {activeTab === "my" && (
              <MyPage
                user={user}
                lang={lang}
                onLangChange={handleLangChange}
                onLogout={handleLogout}
                onTransactions={() => setSubView("transactions")}
                onCollection={() => setSubView("collection")}
              />
            )}
          </>
        )}

        {/* Bottom Nav */}
        {subView === null && (
          <div className="bottom-nav">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <div key={tab.id} className={`nav-item${isActive ? " active" : ""}`} onClick={() => { setActiveTab(tab.id); setSubView(null); }}>
                  <div className="nav-icon">{tab.icon}</div>
                  <span className="nav-label">{tab.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
