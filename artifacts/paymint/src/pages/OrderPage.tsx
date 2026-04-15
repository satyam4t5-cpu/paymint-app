import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { getOrders, Order } from "@/lib/storage";

interface OrderPageProps {
  lang: Lang;
  refreshKey: number;
}

type FilterType = "all" | "pending" | "success" | "cancelled";

export default function OrderPage({ lang, refreshKey }: OrderPageProps) {
  const t = T[lang];
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setOrders(getOrders());
  }, [refreshKey]);

  const filtered = orders.filter((o) => {
    const matchFilter = filter === "all" || o.status === filter;
    const matchSearch = search === "" || o.id.toLowerCase().includes(search.toLowerCase()) || String(o.amount).includes(search);
    return matchFilter && matchSearch;
  });

  const statusBadge = (status: string) => {
    const map: Record<string, string> = { pending: "badge-yellow", success: "badge-green", cancelled: "badge-red" };
    const labelMap: Record<string, string> = { pending: t.pending, success: t.success, cancelled: t.cancelled };
    return <span className={map[status] || "badge-yellow"}>{labelMap[status] || status}</span>;
  };

  const FILTERS: FilterType[] = ["all", "pending", "success", "cancelled"];
  const filterLabels: Record<FilterType, string> = {
    all: "All",
    pending: t.pending,
    success: t.success,
    cancelled: t.cancelled,
  };

  return (
    <div style={{ paddingBottom: "90px" }}>
      {/* Header */}
      <div style={{ padding: "18px 20px 14px", background: "#fff" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{t.orderHistory}</h2>
      </div>

      <div style={{ padding: "0 20px" }}>
        {/* Search */}
        <div style={{ position: "relative", marginBottom: "14px" }}>
          <Search size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
          <input className="pm-input" placeholder="Search by ID or amount..." style={{ paddingLeft: "40px" }} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Filter Tabs */}
        <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", marginBottom: "14px" }}>
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "7px 16px", borderRadius: "20px", border: "none", cursor: "pointer", whiteSpace: "nowrap",
              background: filter === f ? "#FFC107" : "#F5F6FA",
              color: filter === f ? "#1A1A2E" : "#9CA3AF",
              fontWeight: filter === f ? "700" : "500",
              fontSize: "13px", transition: "all 0.2s"
            }}>
              {filterLabels[f]}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <span style={{ fontSize: "48px", display: "block", marginBottom: "14px" }}>📋</span>
            <p style={{ fontSize: "16px", fontWeight: "600", color: "#1A1A2E", margin: "0 0 6px" }}>{t.noOrders}</p>
            <p style={{ fontSize: "13px", color: "#9CA3AF" }}>Your order history will appear here</p>
          </div>
        ) : (
          <div className="pm-card" style={{ padding: "4px 16px" }}>
            {filtered.map((o, i) => (
              <div key={o.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 0",
                borderBottom: i < filtered.length - 1 ? "1px solid #F5F5F5" : "none"
              }}>
                <div>
                  <p style={{ fontWeight: "700", color: "#1A1A2E", fontSize: "14px", margin: "0 0 2px" }}>Buy Order</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "0 0 2px" }}>{o.id}</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF", margin: 0 }}>{o.date}</p>
                  {o.utrNumber && <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "2px 0 0" }}>UTR: {o.utrNumber}</p>}
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontWeight: "800", color: "#1A1A2E", fontSize: "16px", margin: "0 0 2px" }}>₹{o.amount.toLocaleString("en-IN")}</p>
                  {o.reward > 0 && <p style={{ fontSize: "12px", color: "#2E7D32", fontWeight: "600", margin: "0 0 4px" }}>+₹{o.reward}</p>}
                  {statusBadge(o.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
