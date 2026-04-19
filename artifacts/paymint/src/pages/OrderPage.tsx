import { useState, useEffect } from "react";
import { Search, RefreshCw } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { dbGetUserOrders } from "@/lib/supabase";
import type { DbOrder } from "@/lib/supabase";

interface OrderPageProps {
  lang: Lang;
  refreshKey: number;
  userPhone: string;
}

type FilterType = "all" | "pending" | "success" | "cancelled" | "timeout";

export default function OrderPage({ lang, refreshKey, userPhone }: OrderPageProps) {
  const t = T[lang];
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadOrders() {
    setLoading(true);
    const { orders: data } = await dbGetUserOrders(userPhone);
    setOrders(data);
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, [refreshKey, userPhone]);

  const filtered = orders.filter((o) => {
    const matchFilter = filter === "all" || o.status === filter;
    const matchSearch = search === "" || o.order_id.toLowerCase().includes(search.toLowerCase()) || String(o.amount).includes(search);
    return matchFilter && matchSearch;
  });

  function statusInfo(status: string) {
    switch (status) {
      case "pending": return { color: "#F59E0B", bg: "#FFFBEB", label: t.pending };
      case "success": return { color: "#16A34A", bg: "#F0FDF4", label: t.success };
      case "cancelled": return { color: "#EF4444", bg: "#FFF5F5", label: t.cancelled };
      case "timeout": return { color: "#6B7280", bg: "#F5F5F5", label: "Timeout" };
      default: return { color: "#9CA3AF", bg: "#F5F5F5", label: status };
    }
  }

  const FILTERS: FilterType[] = ["all", "pending", "success", "cancelled", "timeout"];
  const filterLabels: Record<FilterType, string> = {
    all: "All",
    pending: t.pending,
    success: t.success,
    cancelled: t.cancelled,
    timeout: "Timeout",
  };

  return (
    <div style={{ paddingBottom: "90px", background: "#F5F6FA", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ padding: "18px 20px 14px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.orderHistory}</h2>
        <button onClick={loadOrders} disabled={loading} style={{ background: "#F5F6FA", border: "none", borderRadius: "9px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", fontWeight: "600", color: "#555" }}>
          <RefreshCw size={13} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
          Refresh
        </button>
      </div>

      <div style={{ padding: "12px 16px 0" }}>
        {/* Search */}
        <div style={{ position: "relative", marginBottom: "12px" }}>
          <Search size={15} style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
          <input className="pm-input" placeholder="Search order ID or amount..." style={{ paddingLeft: "38px" }} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Filter Tabs */}
        <div style={{ display: "flex", gap: "7px", overflowX: "auto", paddingBottom: "4px", marginBottom: "12px" }}>
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", whiteSpace: "nowrap",
              background: filter === f ? "#FFC107" : "#fff",
              color: filter === f ? "#1A1A2E" : "#9CA3AF",
              fontWeight: filter === f ? "700" : "500",
              fontSize: "12px", transition: "all 0.2s",
              boxShadow: filter === f ? "0 2px 8px rgba(255,193,7,0.3)" : "0 1px 4px rgba(0,0,0,0.06)"
            }}>
              {filterLabels[f]}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#9CA3AF" }}>
            <RefreshCw size={28} color="#FFC107" style={{ animation: "spin 1s linear infinite", marginBottom: "12px" }} />
            <p style={{ margin: 0, fontSize: "14px" }}>Loading orders...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <span style={{ fontSize: "48px", display: "block", marginBottom: "14px" }}>📋</span>
            <p style={{ fontSize: "16px", fontWeight: "600", color: "#1A1A2E", margin: "0 0 6px" }}>{t.noOrders}</p>
            <p style={{ fontSize: "13px", color: "#9CA3AF" }}>Your order history will appear here</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
            {filtered.map((o) => {
              const s = statusInfo(o.status);
              return (
                <div key={o.order_id} style={{ background: "#fff", borderRadius: "14px", padding: "14px 15px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                    <div>
                      <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 3px" }}>Buy Order</p>
                      <p style={{ fontSize: "11px", color: "#B0B0B0", margin: "0 0 2px" }}>{o.order_id}</p>
                      <p style={{ fontSize: "11px", color: "#B0B0B0", margin: 0 }}>{o.time} · {o.date}</p>
                      {o.utr_number && <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "3px 0 0" }}>UTR: {o.utr_number}</p>}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontWeight: "800", color: "#1A1A2E", fontSize: "17px", margin: "0 0 3px" }}>₹{o.amount.toLocaleString("en-IN")}</p>
                      {o.reward > 0 && (
                        <p style={{ fontSize: "11px", color: "#16A34A", fontWeight: "600", margin: "0 0 5px" }}>+₹{o.reward} reward</p>
                      )}
                      <span style={{ fontSize: "10px", fontWeight: "700", color: s.color, background: s.bg, borderRadius: "5px", padding: "2px 8px" }}>
                        {s.label.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  {o.cancel_reason && (
                    <p style={{ fontSize: "11px", color: "#EF4444", margin: "8px 0 0", background: "#FFF5F5", borderRadius: "7px", padding: "5px 9px" }}>
                      Reason: {o.cancel_reason}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
