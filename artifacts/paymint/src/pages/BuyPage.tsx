import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Upload, CheckCircle, AlertCircle, ChevronDown, RefreshCw, X } from "lucide-react";
import { T, Lang } from "@/lib/translations";
import { saveOrder, generateOrderId, nowTime, nowDate, getOrders } from "@/lib/storage";

interface BuyPageProps {
  lang: Lang;
  onBack: () => void;
  onOrdersRefresh: () => void;
}

type BuyStep = "list" | "payment" | "confirm" | "cancelModal" | "cancelReason" | "changeUPI";
type PendingBlock = "none" | "active";

const LARGE_ORDERS = [1000, 2000, 3000, 5000, 7000, 10000, 12000, 15000, 18000, 20000];
const SMALL_ORDERS = [100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 999];

const UPI_APPS = [
  { id: "phonepe", name: "PhonePe", logo: "https://i.postimg.cc/0yHdMTys/phonepe-icon.png", upiId: "paymint@ybl", holder: "Paymint Pvt Ltd" },
  { id: "paytm", name: "Paytm", logo: "https://i.postimg.cc/mgVpdpZ3/Screenshot-20260418-163836-Google.jpg", upiId: "paymint@paytm", holder: "Paymint Pvt Ltd" },
  { id: "mobikwik", name: "Mobikwik", logo: "https://i.postimg.cc/qRHK24fK/Screenshot-20260418-164437-Google.jpg", upiId: "paymint@mobikwik", holder: "Paymint Pvt Ltd" },
  { id: "freecharge", name: "Freecharge", logo: "https://i.postimg.cc/DwC5QWBV/freecharge-in-mumbai-online-dth-recharge-services-sun-tv-f82vizq9mv.jpg", upiId: "paymint@freecharge", holder: "Paymint Pvt Ltd" },
  { id: "airtel", name: "Airtel", logo: "https://i.postimg.cc/L62Vrkbv/30455c9384889-57ee562a4fba0.jpg", upiId: "paymint@airtel", holder: "Paymint Pvt Ltd" },
];

const CANCEL_REASONS = [
  "I don't want to continue payment",
  "Want to use another payment method",
  "Bank system is under maintenance",
  "UPI payment error",
  "Other reasons",
];

const CONFIRM_SECONDS = 20 * 60;

function calcReward(amount: number) {
  return (amount * 0.055).toFixed(2);
}

export default function BuyPage({ lang, onBack, onOrdersRefresh }: BuyPageProps) {
  const t = T[lang];
  const [tab, setTab] = useState<"large" | "small">("large");
  const [step, setStep] = useState<BuyStep>("list");
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [selectedUPI, setSelectedUPI] = useState<typeof UPI_APPS[0]>(UPI_APPS[0]);
  const [utrNumber, setUtrNumber] = useState("");
  const [utrError, setUtrError] = useState("");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [orderId] = useState(() => generateOrderId());
  const [orderTime] = useState(() => nowTime());
  const [orderDate] = useState(() => nowDate());
  const [countdown, setCountdown] = useState(CONFIRM_SECONDS);
  const [timedOut, setTimedOut] = useState(false);
  const [showBackBlock, setShowBackBlock] = useState(false);
  const [showChangeUPI, setShowChangeUPI] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const orders = (tab === "large" ? LARGE_ORDERS : SMALL_ORDERS);

  useEffect(() => {
    if (step !== "payment" && step !== "confirm") return;
    if (countdown <= 0) { setTimedOut(true); return; }
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { setTimedOut(true); clearInterval(interval); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  function formatCountdown(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function hasPendingOrder() {
    return getOrders().some(o => o.status === "pending");
  }

  function handleBack() {
    if (step === "list") {
      if (hasPendingOrder()) { setShowBackBlock(true); return; }
      onBack();
    } else if (step === "payment") {
      setStep("cancelModal");
    } else if (step === "cancelModal") {
      setStep("payment");
    } else if (step === "cancelReason") {
      setStep("payment");
    } else if (step === "confirm") {
      onBack();
    }
  }

  function handleToggleExpand(idx: number) {
    setExpandedIdx(expandedIdx === idx ? null : idx);
  }

  function handleSelectUPI(app: typeof UPI_APPS[0]) {
    setSelectedUPI(app);
    setShowChangeUPI(false);
  }

  function handleBuyFromExpanded(amount: number, upi: typeof UPI_APPS[0]) {
    setSelectedAmount(amount);
    setSelectedUPI(upi);
    setExpandedIdx(null);
    setStep("payment");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setScreenshot(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleSubmit() {
    if (!utrNumber || utrNumber.length < 10) {
      setUtrError("Please enter a valid UTR number (min 10 digits)");
      return;
    }
    if (!screenshot) {
      setUtrError("Please upload a payment screenshot");
      return;
    }
    saveOrder({
      id: orderId,
      amount: selectedAmount,
      reward: parseFloat(calcReward(selectedAmount)),
      status: "pending",
      date: orderDate,
      time: orderTime,
      utrNumber,
    });
    onOrdersRefresh();
    setStep("confirm");
  }

  function handleCancelSubmit() {
    if (!cancelReason) return;
    saveOrder({
      id: orderId,
      amount: selectedAmount,
      reward: 0,
      status: "cancelled",
      date: nowDate(),
      time: nowTime(),
      cancelReason,
    });
    onOrdersRefresh();
    onBack();
  }

  const qrData = encodeURIComponent(`upi://pay?pa=${selectedUPI.upiId}&pn=${encodeURIComponent("Paymint Pvt Ltd")}&am=${selectedAmount}&cu=INR`);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${qrData}`;

  const STEPS_CONFIRM = ["Transfer", "Submit UTR", "Awaiting Confirmation", "Completed"];

  return (
    <div style={{ paddingBottom: "90px", background: "#F5F6FA", minHeight: "100vh", position: "relative" }}>
      {/* Header */}
      <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderBottom: "1px solid #F0F0F0", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={handleBack} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <h2 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: 0, flex: 1, textAlign: "center" }}>{t.buy}</h2>
        {step === "payment" && !timedOut && (
          <div style={{ background: "#FFF8E1", borderRadius: "8px", padding: "5px 10px", display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "10px", color: "#FF8F00", fontWeight: "700" }}>⏱ {formatCountdown(countdown)}</span>
          </div>
        )}
        {(step === "list" || step === "confirm") && <div style={{ width: "36px" }} />}
      </div>

      {/* ======== LIST STEP ======== */}
      {step === "list" && (
        <div className="page-transition" style={{ padding: "14px 16px 0" }}>
          <div style={{ background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: "10px", padding: "9px 13px", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>💱</span>
            <span style={{ fontSize: "13px", color: "#FF8F00", fontWeight: "600" }}>Reward rate: 5.5% on every order</span>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", background: "#F0F0F0", borderRadius: "12px", padding: "4px", marginBottom: "14px" }}>
            {(["large", "small"] as const).map((type) => (
              <button key={type} onClick={() => { setTab(type); setExpandedIdx(null); }} style={{
                flex: 1, padding: "9px", borderRadius: "9px", border: "none", cursor: "pointer",
                background: tab === type ? "#FFC107" : "transparent",
                color: tab === type ? "#1A1A2E" : "#9CA3AF",
                fontWeight: tab === type ? "700" : "500",
                fontSize: "13px", transition: "all 0.2s"
              }}>{type === "large" ? t.largeOrders : t.smallOrders}</button>
            ))}
          </div>

          {/* Vertical order list */}
          {orders.map((amt, idx) => {
            const isExpanded = expandedIdx === idx;
            const reward = calcReward(amt);
            return (
              <div key={amt} style={{ marginBottom: "10px" }}>
                {/* Order Card */}
                <div style={{
                  background: "#fff", borderRadius: isExpanded ? "14px 14px 0 0" : "14px",
                  padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  border: isExpanded ? "2px solid #FFC107" : "2px solid transparent",
                  transition: "all 0.2s"
                }}>
                  <div>
                    <p style={{ fontSize: "20px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 2px", letterSpacing: "-0.3px" }}>
                      ₹{amt.toLocaleString("en-IN")}
                    </p>
                    <p style={{ fontSize: "12px", color: "#16A34A", fontWeight: "700", margin: 0 }}>
                      +₹{reward} Reward
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleExpand(idx)}
                    style={{
                      background: isExpanded ? "#1A1A2E" : "#FFC107",
                      border: "none", borderRadius: "10px", padding: "9px 18px",
                      cursor: "pointer", fontWeight: "700", fontSize: "13px",
                      color: isExpanded ? "#FFC107" : "#1A1A2E",
                      display: "flex", alignItems: "center", gap: "6px",
                      transition: "all 0.2s"
                    }}
                  >
                    {isExpanded ? "Close" : t.buy}
                    <ChevronDown size={14} style={{ transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                  </button>
                </div>

                {/* Expandable UPI row */}
                {isExpanded && (
                  <div style={{
                    background: "#FFFDF5", border: "2px solid #FFC107", borderTop: "1px solid #FFE082",
                    borderRadius: "0 0 14px 14px", padding: "14px 12px",
                  }}>
                    <p style={{ fontSize: "11px", fontWeight: "700", color: "#B0B0B0", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      Select Payment Method
                    </p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      {UPI_APPS.map((app) => (
                        <button
                          key={app.id}
                          onClick={() => handleBuyFromExpanded(amt, app)}
                          style={{ flex: 1, background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", padding: "0 3px" }}
                        >
                          <div style={{ width: "42px", height: "42px", borderRadius: "12px", overflow: "hidden", border: "1.5px solid #F0F0F0", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <img
                              src={app.logo}
                              alt={app.name}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          </div>
                          <span style={{ fontSize: "8.5px", fontWeight: "600", color: "#555", textAlign: "center", lineHeight: "1.2" }}>{app.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ======== PAYMENT STEP ======== */}
      {step === "payment" && (
        <div className="page-transition" style={{ padding: "14px 16px 0" }}>
          {/* Order + Timer header card */}
          <div style={{ background: "linear-gradient(135deg,#1A1A2E,#2D2D54)", borderRadius: "16px", padding: "16px", marginBottom: "14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", margin: "0 0 3px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Order Amount</p>
              <p style={{ fontSize: "24px", fontWeight: "900", color: "#FFC107", margin: 0 }}>₹{selectedAmount.toLocaleString("en-IN")}</p>
              <p style={{ fontSize: "11px", color: "#16A34A", fontWeight: "700", margin: "3px 0 0" }}>+₹{calcReward(selectedAmount)} reward</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", margin: "0 0 3px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Time Left</p>
              <p style={{ fontSize: "22px", fontWeight: "900", color: timedOut ? "#EF4444" : "#fff", margin: 0, fontFamily: "monospace" }}>{timedOut ? "00:00" : formatCountdown(countdown)}</p>
              {timedOut && <p style={{ fontSize: "10px", color: "#EF4444", margin: "2px 0 0" }}>Expired</p>}
            </div>
          </div>

          {/* UPI Method */}
          <div style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: "10px", fontWeight: "700", color: "#B0B0B0", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Selected UPI Method</p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", overflow: "hidden", border: "1.5px solid #F0F0F0" }}>
                  <img src={selectedUPI.logo} alt={selectedUPI.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div>
                  <p style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 2px" }}>{selectedUPI.name}</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF", margin: 0 }}>{selectedUPI.upiId}</p>
                </div>
              </div>
              <button
                onClick={() => setShowChangeUPI(true)}
                style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", fontWeight: "600", color: "#555" }}
              >
                <RefreshCw size={13} color="#555" /> Change
              </button>
            </div>
          </div>

          {/* Payment Details */}
          <div style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: "10px", fontWeight: "700", color: "#B0B0B0", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Payment Details</p>
            {[
              ["UPI ID", selectedUPI.upiId],
              ["Account Holder", selectedUPI.holder],
              ["Amount", `₹${selectedAmount.toLocaleString("en-IN")}`],
            ].map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #F5F5F5" }}>
                <span style={{ fontSize: "12px", color: "#9CA3AF" }}>{label}</span>
                <span style={{ fontSize: "13px", fontWeight: "700", color: label === "Amount" ? "#FFC107" : "#1A1A2E" }}>{val}</span>
              </div>
            ))}
            {/* QR */}
            <div style={{ textAlign: "center", paddingTop: "14px" }}>
              <p style={{ fontSize: "11px", color: "#9CA3AF", margin: "0 0 8px" }}>Scan QR to Pay</p>
              <div style={{ display: "inline-block", padding: "8px", background: "#fff", border: "1.5px solid #F0F0F0", borderRadius: "12px" }}>
                <img src={qrUrl} alt="QR" width={150} height={150} style={{ display: "block" }} />
              </div>
            </div>
          </div>

          {/* UTR + Screenshot */}
          <div style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: "10px", fontWeight: "700", color: "#B0B0B0", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Payment Proof</p>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>{t.enterUTR} *</label>
              <input
                className="pm-input"
                type="number"
                placeholder={t.utrPlaceholder}
                value={utrNumber}
                onChange={(e) => { setUtrNumber(e.target.value); setUtrError(""); }}
                disabled={timedOut}
              />
            </div>
            <div>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>{t.uploadProof} *</label>
              <label
                onClick={() => !timedOut && fileRef.current?.click()}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                  padding: screenshot ? "12px" : "20px", background: screenshot ? "#F0FDF4" : "#F5F6FA",
                  border: `2px dashed ${screenshot ? "#16A34A" : "#DDD"}`, borderRadius: "10px",
                  cursor: timedOut ? "not-allowed" : "pointer"
                }}
              >
                {screenshot ? (
                  <>
                    <CheckCircle size={18} color="#16A34A" />
                    <span style={{ fontSize: "12px", color: "#16A34A", fontWeight: "600" }}>{screenshotName || "Screenshot uploaded"}</span>
                  </>
                ) : (
                  <>
                    <Upload size={20} color="#B0B0B0" />
                    <span style={{ fontSize: "13px", color: "#9CA3AF" }}>Tap to upload screenshot</span>
                  </>
                )}
              </label>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileChange} />
            </div>
            {utrError && (
              <p style={{ color: "#EF4444", fontSize: "12px", margin: "8px 0 0 2px" }}>{utrError}</p>
            )}
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => setStep("cancelModal")}
              style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "12px", padding: "13px", cursor: "pointer", fontWeight: "700", fontSize: "14px", color: "#555" }}
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSubmit}
              disabled={timedOut}
              style={{
                flex: 2, background: timedOut ? "#9CA3AF" : "#FFC107", border: "none",
                borderRadius: "12px", padding: "13px", cursor: timedOut ? "not-allowed" : "pointer",
                fontWeight: "700", fontSize: "14px", color: timedOut ? "#fff" : "#1A1A2E"
              }}
            >
              {timedOut ? "Order Expired" : t.submit}
            </button>
          </div>
        </div>
      )}

      {/* ======== CANCEL MODAL ======== */}
      {step === "cancelModal" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)", padding: "24px" }}>
          <div style={{ background: "#fff", borderRadius: "22px", padding: "28px 22px", width: "100%", maxWidth: "320px", textAlign: "center", animation: "fadeUp 0.2s ease" }}>
            <div style={{ width: "58px", height: "58px", background: "#FFF5F5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <AlertCircle size={28} color="#EF4444" />
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 10px" }}>Cancel Transaction</h3>
            <p style={{ fontSize: "13px", color: "#9CA3AF", margin: "0 0 22px", lineHeight: "1.6" }}>
              If you have already transferred the funds, please do not cancel. Fill in your UTR instead.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setStep("payment")}
                style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "11px", padding: "12px 6px", cursor: "pointer", fontWeight: "700", fontSize: "11px", color: "#555", lineHeight: "1.4" }}
              >
                Paid? Fill UTR
              </button>
              <button
                onClick={() => setStep("cancelReason")}
                style={{ flex: 1, background: "#EF4444", border: "none", borderRadius: "11px", padding: "12px 6px", cursor: "pointer", fontWeight: "700", fontSize: "11px", color: "#fff", lineHeight: "1.4" }}
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======== CANCEL REASON ======== */}
      {step === "cancelReason" && (
        <div className="page-transition" style={{ padding: "14px 16px 0" }}>
          <div style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "12px", color: "#9CA3AF" }}>Order ID</span>
              <span style={{ fontSize: "12px", fontWeight: "700" }}>{orderId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: "12px", color: "#9CA3AF" }}>Amount</span>
              <span style={{ fontSize: "14px", fontWeight: "800", color: "#EF4444" }}>₹{selectedAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1A1A2E", marginBottom: "12px" }}>Select Cancellation Reason</h3>
          {CANCEL_REASONS.map((reason) => (
            <button key={reason} onClick={() => setCancelReason(reason)} style={{
              width: "100%", background: cancelReason === reason ? "#FFF8E1" : "#fff",
              border: cancelReason === reason ? "2px solid #FFC107" : "2px solid #F0F0F0",
              borderRadius: "12px", padding: "13px 14px", marginBottom: "9px",
              textAlign: "left", cursor: "pointer", fontSize: "13px",
              fontWeight: cancelReason === reason ? "700" : "500",
              color: "#1A1A2E", display: "flex", alignItems: "center", gap: "10px", transition: "all 0.2s"
            }}>
              <div style={{ width: "17px", height: "17px", borderRadius: "50%", border: `2px solid ${cancelReason === reason ? "#FFC107" : "#CCC"}`, background: cancelReason === reason ? "#FFC107" : "transparent", flexShrink: 0 }} />
              {reason}
            </button>
          ))}
          <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
            <button onClick={() => setStep("payment")} style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "11px", padding: "13px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#555" }}>Back</button>
            <button onClick={handleCancelSubmit} disabled={!cancelReason} style={{ flex: 1, background: "#EF4444", border: "none", borderRadius: "11px", padding: "13px", cursor: cancelReason ? "pointer" : "not-allowed", fontWeight: "700", fontSize: "13px", color: "#fff", opacity: cancelReason ? 1 : 0.5 }}>
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* ======== CONFIRM SCREEN ======== */}
      {step === "confirm" && (
        <div className="page-transition" style={{ padding: "14px 16px 0" }}>
          {/* Step Progress */}
          <div style={{ background: "#fff", borderRadius: "14px", padding: "18px 12px", marginBottom: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative" }}>
              <div style={{ position: "absolute", top: "13px", left: "16%", right: "16%", height: "2px", background: "#E0E0E0", zIndex: 0 }} />
              <div style={{ position: "absolute", top: "13px", left: "16%", width: "50%", height: "2px", background: "#FFC107", zIndex: 1 }} />
              {STEPS_CONFIRM.map((s, i) => (
                <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", zIndex: 2, flex: 1 }}>
                  <div style={{
                    width: "26px", height: "26px", borderRadius: "50%",
                    background: i < 3 ? "#FFC107" : "#E0E0E0",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {i < 3 ? <CheckCircle size={14} color="#fff" /> : <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#CCC" }} />}
                  </div>
                  <span style={{ fontSize: "8.5px", fontWeight: "600", color: i < 3 ? "#FF8F00" : "#B0B0B0", textAlign: "center", lineHeight: "1.3" }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Status Card */}
          <div style={{ background: timedOut ? "linear-gradient(135deg,#EF4444,#DC2626)" : "linear-gradient(135deg,#16A34A,#15803D)", borderRadius: "16px", padding: "18px 16px", marginBottom: "14px", color: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
              <span style={{ fontSize: "22px" }}>{timedOut ? "⌛" : "🔐"}</span>
              <h3 style={{ fontSize: "15px", fontWeight: "800", margin: 0 }}>{timedOut ? "Order Expired" : "Awaiting Confirmation"}</h3>
            </div>
            <p style={{ fontSize: "12px", opacity: 0.9, margin: 0, lineHeight: "1.5" }}>
              {timedOut ? "This order expired due to timeout. Please place a new order." : "Your payment is being verified. Please do not leave this page."}
            </p>
            {!timedOut && (
              <div style={{ marginTop: "12px", background: "rgba(255,255,255,0.15)", borderRadius: "10px", padding: "10px", textAlign: "center" }}>
                <p style={{ fontSize: "10px", opacity: 0.8, margin: "0 0 3px", fontWeight: "600" }}>TIME REMAINING</p>
                <p style={{ fontSize: "28px", fontWeight: "900", margin: 0, letterSpacing: "3px", fontFamily: "monospace" }}>{formatCountdown(countdown)}</p>
              </div>
            )}
          </div>

          {/* Order Details */}
          <div style={{ background: "#fff", borderRadius: "14px", padding: "14px 16px", marginBottom: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: "10px", fontWeight: "700", color: "#B0B0B0", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Order Summary</p>
            {[
              ["Order ID", orderId],
              ["Amount", `₹${selectedAmount.toLocaleString("en-IN")}`],
              ["Reward (5.5%)", `+₹${calcReward(selectedAmount)}`],
              ["Order Time", `${orderTime}  ${orderDate}`],
              ["UPI App", selectedUPI.name],
              ["UPI ID", selectedUPI.upiId],
              ["UTR Number", utrNumber || "—"],
              ["Status", timedOut ? "Timeout" : "Pending Verification"],
            ].map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #F5F5F5" }}>
                <span style={{ fontSize: "12px", color: "#9CA3AF" }}>{label}</span>
                <span style={{ fontSize: "12px", fontWeight: "700", color: label === "Reward (5.5%)" ? "#16A34A" : label === "Status" ? (timedOut ? "#EF4444" : "#F59E0B") : "#1A1A2E", maxWidth: "60%", textAlign: "right" }}>{val}</span>
              </div>
            ))}
          </div>

          <button className="pm-btn-yellow" onClick={onBack}>Back to Home</button>
        </div>
      )}

      {/* ======== BACK BLOCK POPUP (pending order) ======== */}
      {showBackBlock && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)", padding: "24px" }}>
          <div style={{ background: "#fff", borderRadius: "22px", padding: "28px 22px", width: "100%", maxWidth: "310px", textAlign: "center", animation: "fadeUp 0.2s ease" }}>
            <div style={{ width: "56px", height: "56px", background: "#FFF8E1", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <span style={{ fontSize: "26px" }}>⏳</span>
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 10px" }}>Active Order Pending</h3>
            <p style={{ fontSize: "13px", color: "#9CA3AF", lineHeight: "1.6", margin: "0 0 22px" }}>
              Your order is still pending. Please complete or cancel it first.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setShowBackBlock(false)} style={{ flex: 1, background: "#F5F6FA", border: "none", borderRadius: "11px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#555" }}>
                Continue Order
              </button>
              <button
                onClick={() => { setShowBackBlock(false); onBack(); }}
                style={{ flex: 1, background: "#EF4444", border: "none", borderRadius: "11px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "13px", color: "#fff" }}
              >
                Leave Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======== CHANGE UPI BOTTOM SHEET ======== */}
      {showChangeUPI && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 150, backdropFilter: "blur(3px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowChangeUPI(false); }}
        >
          <div style={{ background: "#fff", borderRadius: "22px 22px 0 0", padding: "22px 20px 36px", width: "100%", maxWidth: "430px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>Choose UPI App</h3>
              <button onClick={() => setShowChangeUPI(false)} style={{ background: "#F5F6FA", border: "none", borderRadius: "8px", padding: "6px", cursor: "pointer", display: "flex" }}>
                <X size={16} color="#555" />
              </button>
            </div>
            {UPI_APPS.map((app) => (
              <button
                key={app.id}
                onClick={() => handleSelectUPI(app)}
                style={{
                  width: "100%", background: selectedUPI.id === app.id ? "#FFF8E1" : "#F5F6FA",
                  border: selectedUPI.id === app.id ? "2px solid #FFC107" : "2px solid transparent",
                  borderRadius: "12px", padding: "12px 14px", marginBottom: "9px",
                  display: "flex", alignItems: "center", gap: "12px", cursor: "pointer"
                }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", overflow: "hidden", border: "1px solid #F0F0F0", flexShrink: 0 }}>
                  <img src={app.logo} alt={app.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ textAlign: "left" }}>
                  <p style={{ fontSize: "14px", fontWeight: "700", color: "#1A1A2E", margin: "0 0 2px" }}>{app.name}</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF", margin: 0 }}>{app.upiId}</p>
                </div>
                {selectedUPI.id === app.id && <CheckCircle size={16} color="#FFC107" style={{ marginLeft: "auto" }} />}
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
