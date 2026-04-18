import { ArrowLeft, TrendingUp } from "lucide-react";
import { getOrders } from "@/lib/storage";
import type { Order } from "@/lib/storage";

interface TransactionPageProps {
  onBack: () => void;
}

function txLabel(order: Order) {
  if (order.status === "cancelled") return "Cancelled Order";
  if (order.status === "timeout") return "Order Timeout";
  if (order.status === "success") return "Commission";
  return "Buy Order";
}

function txSign(order: Order) {
  if (order.status === "cancelled" || order.status === "timeout") return "";
  return "+";
}

function txAmount(order: Order) {
  if (order.status === "success" && order.reward > 0) return order.reward;
  return order.amount;
}

function statusColor(status: Order["status"]) {
  if (status === "success") return "#16A34A";
  if (status === "pending") return "#F59E0B";
  if (status === "cancelled") return "#EF4444";
  return "#9CA3AF";
}

function statusBg(status: Order["status"]) {
  if (status === "success") return "#F0FDF4";
  if (status === "pending") return "#FFFBEB";
  if (status === "cancelled") return "#FFF5F5";
  return "#F5F5F5";
}

function statusLabel(status: Order["status"]) {
  if (status === "success") return "Success";
  if (status === "pending") return "Pending";
  if (status === "cancelled") return "Cancelled";
  return "Timeout";
}

export default function TransactionPage({ onBack }: TransactionPageProps) {
  const orders = getOrders();

  return (
    <div style={{ background: "#F5F6FA", minHeight: "100vh", paddingBottom: "20px" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderBottom: "1px solid #F0F0F0", position: "sticky", top: 0, zIndex: 10 }}>
        <button
          onClick={onBack}
          style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}
        >
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Transaction History</h2>
      </div>

      <div style={{ padding: "16px" }}>
        {orders.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: "80px" }}>
            <div style={{ width: "64px", height: "64px", background: "#FFF8E1", borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <TrendingUp size={28} color="#FFC107" />
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 8px" }}>No Transactions Yet</h3>
            <p style={{ fontSize: "13px", color: "#9CA3AF", margin: 0 }}>Your transaction history will appear here</p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              style={{
                background: "#fff", borderRadius: "14px", padding: "14px 16px",
                marginBottom: "10px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                display: "flex", alignItems: "center", justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "42px", height: "42px", borderRadius: "12px",
                  background: statusBg(order.status),
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "18px", flexShrink: 0
                }}>
                  {order.status === "success" ? "💰" : order.status === "pending" ? "⏳" : order.status === "cancelled" ? "❌" : "⌛"}
                </div>
                <div>
                  <p style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 3px" }}>{txLabel(order)}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{
                      fontSize: "10px", fontWeight: "700", color: statusColor(order.status),
                      background: statusBg(order.status), borderRadius: "5px", padding: "2px 7px"
                    }}>
                      {statusLabel(order.status)}
                    </span>
                    <span style={{ fontSize: "11px", color: "#B0B0B0" }}>
                      {order.time || "—"}
                    </span>
                    <span style={{ fontSize: "11px", color: "#B0B0B0" }}>
                      {order.date || "—"}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <p style={{
                  fontSize: "15px", fontWeight: "800", margin: "0 0 2px",
                  color: order.status === "cancelled" || order.status === "timeout" ? "#9CA3AF" : "#16A34A"
                }}>
                  {txSign(order)}₹{txAmount(order).toLocaleString("en-IN")}
                </p>
                <p style={{ fontSize: "11px", color: "#B0B0B0", margin: 0 }}>#{order.id.slice(-6)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
