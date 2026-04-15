import { useState } from "react";
import { ArrowLeft, X, Upload, CheckCircle } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { saveOrder, generateOrderId } from "@/lib/storage";

interface BuyPageProps {
  lang: Lang;
  onBack: () => void;
  onOrdersRefresh: () => void;
}

type BuyStep = "list" | "upi" | "payment" | "utr" | "cancel" | "done";

const LARGE_ORDERS = [1000, 2000, 3000, 5000, 7000, 10000, 12000, 15000, 18000, 20000].map(amt => ({
  amount: amt,
  reward: Math.floor(amt * 0.05),
}));

const SMALL_ORDERS = [100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 999].map(amt => ({
  amount: amt,
  reward: Math.floor(amt * 0.05),
}));

const UPI_APPS = [
  { id: "phonepe", name: "PhonePe", color: "#5f259f", letter: "P", upiId: "paymint@ybl" },
  { id: "gpay", name: "Google Pay", color: "#4285F4", letter: "G", upiId: "paymint@okicici" },
  { id: "paytm", name: "Paytm", color: "#00BAF2", letter: "PT", upiId: "paymint@paytm" },
  { id: "freecharge", name: "Freecharge", color: "#F4511E", letter: "F", upiId: "paymint@freecharge" },
  { id: "airtel", name: "Airtel Thanks", color: "#E40020", letter: "A", upiId: "paymint@airtel" },
];

const RECEIVER_NAME = "Paymint Pvt Ltd";

export default function BuyPage({ lang, onBack, onOrdersRefresh }: BuyPageProps) {
  const t = T[lang];
  const [tab, setTab] = useState<"large" | "small">("large");
  const [step, setStep] = useState<BuyStep>("list");
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [selectedUPI, setSelectedUPI] = useState<typeof UPI_APPS[0] | null>(null);
  const [utrNumber, setUtrNumber] = useState("");
  const [utrError, setUtrError] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [orderId] = useState(() => generateOrderId());

  const orders = tab === "large" ? LARGE_ORDERS : SMALL_ORDERS;

  function handleBuy(amount: number) {
    setSelectedAmount(amount);
    setStep("upi");
  }

  function handleSelectUPI(app: typeof UPI_APPS[0]) {
    setSelectedUPI(app);
    setStep("payment");
  }

  function handlePayNow() {
    setStep("utr");
  }

  function handleSubmitUTR() {
    if (!utrNumber || utrNumber.length < 10) {
      setUtrError("Please enter a valid UTR number (min 10 digits)");
      return;
    }
    saveOrder({ id: orderId, amount: selectedAmount, reward: Math.floor(selectedAmount * 0.05), status: "pending", date: new Date().toLocaleDateString("en-IN"), utrNumber });
    onOrdersRefresh();
    setStep("done");
  }

  function handleCancel() {
    setStep("cancel");
  }

  function handleCancelSubmit() {
    if (!cancelReason) return;
    saveOrder({ id: orderId, amount: selectedAmount, reward: 0, status: "cancelled", date: new Date().toLocaleDateString("en-IN"), cancelReason });
    onOrdersRefresh();
    onBack();
  }

  const qrData = selectedUPI
    ? encodeURIComponent(`upi://pay?pa=${selectedUPI.upiId}&pn=${encodeURIComponent(RECEIVER_NAME)}&am=${selectedAmount}&cu=INR`)
    : "";
  const qrUrl = qrData ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrData}` : "";

  const CANCEL_REASONS = [t.paymentFailed, t.wrongAmount, t.changedMind, t.other];

  return (
    <div style={{ paddingBottom: "90px" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderBottom: "1px solid #F0F0F0" }}>
        <button
          onClick={step === "list" ? onBack : () => setStep(step === "utr" || step === "cancel" ? "payment" : step === "payment" ? "upi" : "list")}
          style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}
        >
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: 0, flex: 1, textAlign: "center" }}>{t.buy}</h2>
        <div style={{ width: "36px" }} />
      </div>

      {/* LIST STEP */}
      {step === "list" && (
        <div className="page-transition" style={{ padding: "16px 20px 0" }}>
          {/* Rate */}
          <div style={{ background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: "10px", padding: "10px 14px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "16px" }}>💱</span>
            <span style={{ fontSize: "13px", color: "#FF8F00", fontWeight: "600" }}>{t.rate}</span>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", background: "#F5F6FA", borderRadius: "12px", padding: "4px", marginBottom: "16px" }}>
            {(["large", "small"] as const).map((type) => (
              <button key={type} onClick={() => setTab(type)} style={{
                flex: 1, padding: "10px", borderRadius: "10px", border: "none", cursor: "pointer",
                background: tab === type ? "#FFC107" : "transparent",
                color: tab === type ? "#1A1A2E" : "#9CA3AF",
                fontWeight: tab === type ? "700" : "500",
                fontSize: "14px", transition: "all 0.2s"
              }}>
                {type === "large" ? t.largeOrders : t.smallOrders}
              </button>
            ))}
          </div>

          {/* Order Cards */}
          {orders.map((o) => (
            <div key={o.amount} className="pm-card" style={{ marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <p style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 2px" }}>₹{o.amount.toLocaleString("en-IN")}</p>
                <p style={{ fontSize: "12px", color: "#2E7D32", fontWeight: "600", margin: "0 0 2px" }}>+₹{o.reward} Reward</p>
                <p style={{ fontSize: "12px", color: "#9CA3AF", margin: 0 }}>Limit: ₹{o.amount.toLocaleString("en-IN")}</p>
              </div>
              <button className="pm-btn-yellow" style={{ width: "auto", padding: "10px 22px", fontSize: "14px" }} onClick={() => handleBuy(o.amount)}>
                {t.buy}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* UPI SELECTION STEP */}
      {step === "upi" && (
        <div className="page-transition" style={{ padding: "16px 20px 0" }}>
          <div className="pm-card" style={{ marginBottom: "16px", background: "linear-gradient(135deg, #FFF8E1, #FFFDE7)", border: "1.5px solid #FFE082" }}>
            <p style={{ fontSize: "12px", color: "#FF8F00", fontWeight: "600", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Order Amount</p>
            <p style={{ fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>₹{selectedAmount.toLocaleString("en-IN")}</p>
          </div>

          <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1A1A2E", marginBottom: "14px" }}>{t.selectUPI}</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {UPI_APPS.map((app) => (
              <button key={app.id} onClick={() => handleSelectUPI(app)} style={{
                background: "#fff", border: "1.5px solid #F0F0F0", borderRadius: "16px", padding: "20px 14px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: "10px",
                cursor: "pointer", transition: "all 0.2s"
              }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#FFC107"; (e.currentTarget as HTMLButtonElement).style.background = "#FFFDF0"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#F0F0F0"; (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}
              >
                <div style={{ width: "52px", height: "52px", background: app.color, borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "800", fontSize: "16px" }}>
                  {app.letter}
                </div>
                <span style={{ fontSize: "12px", fontWeight: "600", color: "#1A1A2E" }}>{app.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PAYMENT DETAILS STEP */}
      {step === "payment" && selectedUPI && (
        <div className="page-transition" style={{ padding: "16px 20px 0" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1A1A2E", marginBottom: "16px" }}>{t.paymentDetails}</h3>

          <div className="pm-card" style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F5F5F5" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>{t.receiverName}</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#1A1A2E" }}>{RECEIVER_NAME}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F5F5F5" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>{t.upiId}</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#1A1A2E" }}>{selectedUPI.upiId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Amount</span>
              <span style={{ fontSize: "15px", fontWeight: "800", color: "#FFC107" }}>₹{selectedAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* QR Code */}
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <p style={{ fontSize: "13px", fontWeight: "600", color: "#555", marginBottom: "12px" }}>{t.scanQR}</p>
            <div style={{ display: "inline-block", padding: "12px", background: "#fff", border: "2px solid #F0F0F0", borderRadius: "16px" }}>
              <img src={qrUrl} alt="QR Code" width={180} height={180} style={{ display: "block" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "12px" }}>
              <div style={{ width: "32px", height: "32px", background: selectedUPI.color, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "800", fontSize: "12px" }}>
                {selectedUPI.letter}
              </div>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#1A1A2E" }}>Pay via {selectedUPI.name}</span>
            </div>
          </div>

          <button className="pm-btn-yellow" style={{ marginBottom: "12px" }} onClick={handlePayNow}>{t.payNow}</button>
          <button className="pm-btn-gray" onClick={handleCancel}>{t.cancel}</button>
        </div>
      )}

      {/* UTR STEP */}
      {step === "utr" && (
        <div className="page-transition" style={{ padding: "16px 20px 0" }}>
          <div className="pm-card" style={{ marginBottom: "20px", background: "linear-gradient(135deg, #FFF8E1, #FFFDE7)", border: "1.5px solid #FFE082" }}>
            <p style={{ fontSize: "12px", color: "#FF8F00", fontWeight: "600", margin: "0 0 4px", textTransform: "uppercase" }}>Paid Amount</p>
            <p style={{ fontSize: "28px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>₹{selectedAmount.toLocaleString("en-IN")}</p>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>{t.enterUTR}</label>
            <input
              className="pm-input"
              type="number"
              placeholder={t.utrPlaceholder}
              value={utrNumber}
              onChange={(e) => { setUtrNumber(e.target.value); setUtrError(""); }}
            />
            {utrError && <p style={{ color: "#EF4444", fontSize: "12px", margin: "4px 0 0 4px" }}>{utrError}</p>}
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "8px" }}>{t.uploadProof}</label>
            <label style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              gap: "8px", padding: "28px", background: "#F5F6FA", border: "2px dashed #DDD",
              borderRadius: "12px", cursor: "pointer"
            }}>
              <Upload size={24} color="#B0B0B0" />
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Tap to upload screenshot</span>
              <input type="file" accept="image/*" style={{ display: "none" }} />
            </label>
          </div>

          <button className="pm-btn-yellow" style={{ marginBottom: "12px" }} onClick={handleSubmitUTR}>{t.submit}</button>
          <button className="pm-btn-gray" onClick={handleCancel}>{t.cancel}</button>
        </div>
      )}

      {/* CANCEL REASONS STEP */}
      {step === "cancel" && (
        <div className="page-transition" style={{ padding: "16px 20px 0" }}>
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <span style={{ fontSize: "48px", display: "block", marginBottom: "12px" }}>😔</span>
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 6px" }}>{t.cancelReason}</h3>
            <p style={{ fontSize: "14px", color: "#9CA3AF" }}>Please select a reason</p>
          </div>

          {CANCEL_REASONS.map((reason) => (
            <button key={reason} onClick={() => setCancelReason(reason)} style={{
              width: "100%", background: cancelReason === reason ? "#FFF8E1" : "#F5F6FA",
              border: cancelReason === reason ? "2px solid #FFC107" : "2px solid transparent",
              borderRadius: "12px", padding: "14px 16px", marginBottom: "10px",
              textAlign: "left", cursor: "pointer", fontSize: "14px",
              fontWeight: cancelReason === reason ? "700" : "500",
              color: "#1A1A2E", display: "flex", alignItems: "center", gap: "10px",
              transition: "all 0.2s"
            }}>
              <div style={{ width: "18px", height: "18px", borderRadius: "50%", border: `2px solid ${cancelReason === reason ? "#FFC107" : "#CCC"}`, background: cancelReason === reason ? "#FFC107" : "transparent", flexShrink: 0 }} />
              {reason}
            </button>
          ))}

          <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
            <button className="pm-btn-gray" onClick={() => setStep("payment")}>Back</button>
            <button className="pm-btn-yellow" onClick={handleCancelSubmit} style={{ opacity: cancelReason ? 1 : 0.5 }}>Confirm</button>
          </div>
        </div>
      )}

      {/* DONE STEP */}
      {step === "done" && (
        <div className="page-transition" style={{ padding: "32px 20px 0", textAlign: "center" }}>
          <div style={{ width: "80px", height: "80px", background: "#FFF8E1", borderRadius: "24px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <CheckCircle size={44} color="#FFC107" />
          </div>
          <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 10px" }}>Order Submitted!</h3>
          <p style={{ fontSize: "14px", color: "#9CA3AF", marginBottom: "8px" }}>Your order for <strong>₹{selectedAmount.toLocaleString("en-IN")}</strong> is under review.</p>
          <div className="pm-card" style={{ margin: "24px 0", textAlign: "left" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #F5F5F5" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Order ID</span>
              <span style={{ fontSize: "13px", fontWeight: "700" }}>{orderId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #F5F5F5" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Amount</span>
              <span style={{ fontSize: "13px", fontWeight: "700" }}>₹{selectedAmount.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
              <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Status</span>
              <span className="badge-yellow">{t.pending}</span>
            </div>
          </div>
          <button className="pm-btn-yellow" onClick={onBack}>Back to Home</button>
        </div>
      )}
    </div>
  );
}
