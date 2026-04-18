import { useState, useEffect } from "react";
import { Users, ClipboardList, Settings, LogOut, RefreshCw, Plus, Minus, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { dbGetAllUsers, dbUpdateBalance, dbGetAllOrders, dbApproveOrder, dbRejectOrder, getPaymentSettings, savePaymentSettings } from "@/lib/supabase";
import type { DbUser, DbOrder } from "@/lib/supabase";

interface AdminDashboardProps {
  onLogout: () => void;
}

type Tab = "users" | "orders" | "settings";

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<DbUser[]>([]);
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [balanceModal, setBalanceModal] = useState<{ user: DbUser; type: "add" | "deduct" } | null>(null);
  const [balanceAmount, setBalanceAmount] = useState("");
  const [settings, setSettings] = useState(getPaymentSettings());
  const [settingsSaved, setSettingsSaved] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadUsers() {
    setLoading(true);
    const { users: data, error } = await dbGetAllUsers();
    if (error) showToast("Error: " + error);
    else setUsers(data);
    setLoading(false);
  }

  async function loadOrders() {
    setLoading(true);
    const { orders: data, error } = await dbGetAllOrders();
    if (error) showToast("Error: " + error);
    else setOrders(data);
    setLoading(false);
  }

  useEffect(() => {
    if (tab === "users") loadUsers();
    else if (tab === "orders") loadOrders();
  }, [tab]);

  async function handleBalanceUpdate() {
    if (!balanceModal) return;
    const amt = parseFloat(balanceAmount);
    if (isNaN(amt) || amt <= 0) { showToast("Enter a valid amount"); return; }
    const current = balanceModal.user.balance || 0;
    const newBalance = balanceModal.type === "add" ? current + amt : Math.max(0, current - amt);
    const { error } = await dbUpdateBalance(balanceModal.user.phone, newBalance);
    if (error) showToast("Error: " + error);
    else {
      showToast(`Balance ${balanceModal.type === "add" ? "added" : "deducted"} successfully`);
      setBalanceModal(null);
      setBalanceAmount("");
      loadUsers();
    }
  }

  async function handleApprove(order: DbOrder) {
    const totalReward = order.amount + order.reward;
    const { error } = await dbApproveOrder(order.order_id, order.phone, totalReward);
    if (error) showToast("Error: " + error);
    else { showToast("Order approved & balance updated"); loadOrders(); }
  }

  async function handleReject(order: DbOrder) {
    const { error } = await dbRejectOrder(order.order_id);
    if (error) showToast("Error: " + error);
    else { showToast("Order rejected"); loadOrders(); }
  }

  function handleSaveSettings() {
    savePaymentSettings(settings);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  }

  function statusColor(s: string) {
    if (s === "success") return "#16A34A";
    if (s === "pending") return "#F59E0B";
    if (s === "cancelled") return "#EF4444";
    return "#9CA3AF";
  }

  function statusBg(s: string) {
    if (s === "success") return "#F0FDF4";
    if (s === "pending") return "#FFFBEB";
    if (s === "cancelled") return "#FFF5F5";
    return "#F5F5F5";
  }

  const TABS = [
    { id: "users" as Tab, label: "Users", icon: <Users size={18} /> },
    { id: "orders" as Tab, label: "Orders", icon: <ClipboardList size={18} /> },
    { id: "settings" as Tab, label: "Settings", icon: <Settings size={18} /> },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#F5F6FA", fontFamily: "system-ui, sans-serif" }}>
      {/* Top Bar */}
      <div style={{ background: "#1A1A2E", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "34px", height: "34px", background: "#FFC107", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "16px", color: "#1A1A2E" }}>P</div>
          <div>
            <p style={{ fontSize: "14px", fontWeight: "800", color: "#fff", margin: 0 }}>Paymint Admin</p>
            <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", margin: 0 }}>Management Panel</p>
          </div>
        </div>
        <button onClick={() => { localStorage.removeItem("paymint_admin"); onLogout(); }} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", color: "#fff", fontSize: "12px", fontWeight: "600" }}>
          <LogOut size={14} /> Logout
        </button>
      </div>

      {/* Tab Nav */}
      <div style={{ background: "#fff", padding: "0 16px", display: "flex", borderBottom: "1px solid #F0F0F0" }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: "13px 8px", border: "none", cursor: "pointer",
            background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
            borderBottom: tab === t.id ? "2.5px solid #FFC107" : "2.5px solid transparent",
            color: tab === t.id ? "#FFC107" : "#9CA3AF", fontWeight: tab === t.id ? "700" : "500",
            fontSize: "11px", transition: "all 0.2s"
          }}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "16px" }}>
        {/* === USERS === */}
        {tab === "users" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>All Users ({users.length})</h3>
              <button onClick={loadUsers} style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "600", color: "#555" }}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}><Loader2 size={28} color="#FFC107" style={{ animation: "spin 1s linear infinite" }} /></div>
            ) : users.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#9CA3AF", fontSize: "14px" }}>No users found</div>
            ) : (
              users.map((u) => (
                <div key={u.phone} style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <div>
                      <p style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 3px" }}>+91 {u.phone}</p>
                      <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "0 0 3px" }}>UID: {u.uid}</p>
                      <p style={{ fontSize: "13px", fontWeight: "700", color: "#16A34A", margin: 0 }}>₹{(u.balance || 0).toFixed(2)}</p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => { setBalanceModal({ user: u, type: "add" }); setBalanceAmount(""); }}
                        style={{ background: "#F0FDF4", border: "1.5px solid #A5D6A7", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: "700", color: "#16A34A" }}
                      >
                        <Plus size={12} /> Add
                      </button>
                      <button
                        onClick={() => { setBalanceModal({ user: u, type: "deduct" }); setBalanceAmount(""); }}
                        style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: "700", color: "#EF4444" }}
                      >
                        <Minus size={12} /> Deduct
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* === ORDERS === */}
        {tab === "orders" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>All Orders ({orders.length})</h3>
              <button onClick={loadOrders} style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "600", color: "#555" }}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}><Loader2 size={28} color="#FFC107" style={{ animation: "spin 1s linear infinite" }} /></div>
            ) : orders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#9CA3AF", fontSize: "14px" }}>No orders yet</div>
            ) : (
              orders.map((o) => (
                <div key={o.order_id} style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <div>
                      <p style={{ fontSize: "12px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 3px" }}>{o.order_id}</p>
                      <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 3px" }}>+91 {o.phone}</p>
                      <p style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 3px" }}>₹{o.amount}</p>
                      <p style={{ fontSize: "11px", color: "#16A34A", fontWeight: "600", margin: 0 }}>Reward: +₹{o.reward}</p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: statusColor(o.status), background: statusBg(o.status), borderRadius: "6px", padding: "3px 8px" }}>
                        {o.status.toUpperCase()}
                      </span>
                      <p style={{ fontSize: "11px", color: "#B0B0B0", margin: "5px 0 0" }}>{o.time} {o.date}</p>
                      {o.utr_number && <p style={{ fontSize: "11px", color: "#555", margin: "3px 0 0" }}>UTR: {o.utr_number}</p>}
                    </div>
                  </div>
                  {o.status === "pending" && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleApprove(o)}
                        style={{ flex: 1, background: "#16A34A", border: "none", borderRadius: "9px", padding: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#fff" }}
                      >
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(o)}
                        style={{ flex: 1, background: "#EF4444", border: "none", borderRadius: "9px", padding: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "#fff" }}
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* === SETTINGS === */}
        {tab === "settings" && (
          <div>
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 16px" }}>Payment Settings</h3>
            <div style={{ background: "#fff", borderRadius: "16px", padding: "18px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>UPI ID</label>
                <input className="pm-input" type="text" placeholder="e.g. paymint@ybl" value={settings.upi_id} onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })} />
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Account Holder Name</label>
                <input className="pm-input" type="text" placeholder="e.g. Paymint Pvt Ltd" value={settings.holder_name} onChange={(e) => setSettings({ ...settings, holder_name: e.target.value })} />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>QR Code Image URL</label>
                <input className="pm-input" type="text" placeholder="Paste image URL of QR code" value={settings.qr_url} onChange={(e) => setSettings({ ...settings, qr_url: e.target.value })} />
                {settings.qr_url && (
                  <div style={{ marginTop: "10px", textAlign: "center" }}>
                    <img src={settings.qr_url} alt="QR" style={{ width: "140px", height: "140px", objectFit: "contain", borderRadius: "10px", border: "1.5px solid #F0F0F0" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  </div>
                )}
              </div>
              <button
                onClick={handleSaveSettings}
                className="pm-btn-yellow"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                {settingsSaved ? <><CheckCircle size={16} /> Saved!</> : "Save Settings"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Balance Modal */}
      {balanceModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)", padding: "24px" }}>
          <div style={{ background: "#fff", borderRadius: "20px", padding: "24px", width: "100%", maxWidth: "310px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 6px" }}>
              {balanceModal.type === "add" ? "Add Balance" : "Deduct Balance"}
            </h3>
            <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 16px" }}>
              User: +91 {balanceModal.user.phone} · Current: ₹{(balanceModal.user.balance || 0).toFixed(2)}
            </p>
            <div style={{ marginBottom: "18px" }}>
              <input
                className="pm-input"
                type="number"
                placeholder="Enter amount (₹)"
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(e.target.value)}
                autoFocus
              />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setBalanceModal(null)} style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#555" }}>
                Cancel
              </button>
              <button
                onClick={handleBalanceUpdate}
                style={{ flex: 1, background: balanceModal.type === "add" ? "#16A34A" : "#EF4444", border: "none", borderRadius: "10px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#fff" }}
              >
                {balanceModal.type === "add" ? "Add" : "Deduct"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)", background: "#1A1A2E", color: "#fff", borderRadius: "10px", padding: "11px 20px", fontSize: "13px", fontWeight: "600", zIndex: 300, whiteSpace: "nowrap", boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
          {toast}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
