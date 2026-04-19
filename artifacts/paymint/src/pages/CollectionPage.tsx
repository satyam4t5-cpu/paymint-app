import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle, Loader2, ChevronRight, X } from "lucide-react";
import { dbSavePaymentMethod, dbGetPaymentMethod } from "@/lib/supabase";

const METHODS = [
  { id: "paytm", name: "Paytm", logo: "https://i.postimg.cc/mgVpdpZ3/Screenshot-20260418-163836-Google.jpg" },
  { id: "phonepe", name: "PhonePe", logo: "https://i.postimg.cc/0yHdMTys/phonepe-icon.png" },
  { id: "mobikwik", name: "Mobikwik", logo: "https://i.postimg.cc/qRHK24fK/Screenshot-20260418-164437-Google.jpg" },
  { id: "freecharge", name: "Freecharge", logo: "https://i.postimg.cc/DwC5QWBV/freecharge-in-mumbai-online-dth-recharge-services-sun-tv-f82vizq9mv.jpg" },
  { id: "airtel", name: "Airtel", logo: "https://i.postimg.cc/L62Vrkbv/30455c9384889-57ee562a4fba0.jpg" },
];

interface CollectionPageProps {
  userPhone: string;
  onBack: () => void;
}

export default function CollectionPage({ userPhone, onBack }: CollectionPageProps) {
  const [selectedMethod, setSelectedMethod] = useState<{ id: string; name: string } | null>(null);
  const [formName, setFormName] = useState("");
  const [formUpi, setFormUpi] = useState("");
  const [formHolder, setFormHolder] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (selectedMethod) {
      setFetchLoading(true);
      setSuccess(false);
      setError("");
      dbGetPaymentMethod(userPhone).then(({ data }) => {
        if (data) {
          setFormName(data.name || "");
          setFormUpi(data.upi_id || "");
          setFormHolder(data.holder_name || "");
        } else {
          setFormName("");
          setFormUpi("");
          setFormHolder("");
        }
        setFetchLoading(false);
      });
    }
  }, [selectedMethod, userPhone]);

  async function handleSave() {
    if (!selectedMethod) return;
    if (!formName.trim() || !formUpi.trim() || !formHolder.trim()) {
      setError("All fields are required.");
      return;
    }
    setError("");
    setLoading(true);
    const { error: saveErr } = await dbSavePaymentMethod({
      phone: userPhone,
      name: formName.trim(),
      upi_id: formUpi.trim(),
      holder_name: formHolder.trim(),
      method: selectedMethod.name,
    });
    setLoading(false);
    if (saveErr) {
      setError("Failed to save: " + saveErr);
    } else {
      setSuccess(true);
    }
  }

  return (
    <div style={{ background: "#F5F6FA", minHeight: "100vh", paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ padding: "16px 18px", background: "#fff", display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid #F0F0F0" }}>
        <button onClick={selectedMethod ? () => setSelectedMethod(null) : onBack} style={{ background: "#F5F6FA", border: "none", borderRadius: "10px", padding: "8px", cursor: "pointer", display: "flex" }}>
          <ArrowLeft size={20} color="#1A1A2E" />
        </button>
        <h2 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>
          {selectedMethod ? `${selectedMethod.name} — Payment Method` : "Collection"}
        </h2>
      </div>

      {!selectedMethod ? (
        /* List of payment methods */
        <div style={{ padding: "14px" }}>
          <p style={{ fontSize: "12px", color: "#9CA3AF", margin: "0 0 14px", lineHeight: "1.6" }}>
            Add your payment details for withdrawals. Your saved UPI ID will be used to process sell orders.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
            {METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedMethod(m)}
                style={{
                  background: "#fff", border: "1.5px solid #F0F0F0", borderRadius: "14px",
                  padding: "14px 15px", display: "flex", alignItems: "center", gap: "14px",
                  cursor: "pointer", width: "100%", textAlign: "left",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.04)", transition: "all 0.2s"
                }}
                onTouchStart={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FFFDF0"; (e.currentTarget as HTMLButtonElement).style.borderColor = "#FFC107"; }}
                onTouchEnd={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; (e.currentTarget as HTMLButtonElement).style.borderColor = "#F0F0F0"; }}
              >
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", overflow: "hidden", flexShrink: 0, background: "#F8F8F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img
                    src={m.logo}
                    alt={m.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
                <span style={{ flex: 1, fontSize: "15px", fontWeight: "700", color: "#1A1A2E" }}>{m.name}</span>
                <ChevronRight size={18} color="#BDBDBD" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Form */
        <div style={{ padding: "16px 14px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "18px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", marginBottom: "14px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "42px", height: "42px", borderRadius: "11px", overflow: "hidden", background: "#F5F5F5", flexShrink: 0 }}>
              <img src={selectedMethod ? METHODS.find(m => m.id === selectedMethod.id)?.logo : ""} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
            <div>
              <p style={{ fontSize: "14px", fontWeight: "800", color: "#1A1A2E", margin: 0 }}>{selectedMethod.name}</p>
              <p style={{ fontSize: "11px", color: "#9CA3AF", margin: 0 }}>Enter your payment details</p>
            </div>
          </div>

          {fetchLoading ? (
            <div style={{ textAlign: "center", padding: "30px" }}>
              <Loader2 size={24} color="#FFC107" style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ fontSize: "13px", color: "#9CA3AF", marginTop: "10px" }}>Loading saved data...</p>
            </div>
          ) : success ? (
            <div style={{ textAlign: "center", padding: "30px 20px" }}>
              <div style={{ width: "60px", height: "60px", background: "#F0FDF4", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <CheckCircle size={30} color="#16A34A" />
              </div>
              <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#1A1A2E", margin: "0 0 8px" }}>Payment Method Saved!</h3>
              <p style={{ fontSize: "13px", color: "#9CA3AF", margin: "0 0 22px" }}>Your {selectedMethod.name} details have been saved successfully.</p>
              <button className="pm-btn-yellow" onClick={() => setSelectedMethod(null)}>Back to Collection</button>
            </div>
          ) : (
            <div style={{ background: "#fff", borderRadius: "16px", padding: "18px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              {error && (
                <div style={{ background: "#FFF5F5", border: "1.5px solid #FCA5A5", borderRadius: "10px", padding: "10px 13px", marginBottom: "14px", fontSize: "13px", color: "#DC2626", fontWeight: "600", display: "flex", gap: "7px", alignItems: "center" }}>
                  <X size={14} /> {error}
                </div>
              )}

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Mobile Number</label>
                <div className="phone-row">
                  <div className="phone-prefix"><span style={{ fontSize: "18px" }}>🇮🇳</span><span>+91</span></div>
                  <input className="phone-prefix-input" type="tel" value={userPhone} readOnly style={{ background: "#F8F8F8", color: "#9CA3AF" }} />
                </div>
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Full Name</label>
                <input className="pm-input" type="text" placeholder="Enter your full name" value={formName} onChange={(e) => { setFormName(e.target.value); setError(""); }} />
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>UPI ID</label>
                <input className="pm-input" type="text" placeholder="e.g. yourname@paytm" value={formUpi} onChange={(e) => { setFormUpi(e.target.value); setError(""); }} />
              </div>

              <div style={{ marginBottom: "22px" }}>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "#555", display: "block", marginBottom: "7px" }}>Account Holder Name</label>
                <input className="pm-input" type="text" placeholder="Name as on bank account" value={formHolder} onChange={(e) => { setFormHolder(e.target.value); setError(""); }} />
              </div>

              <button className="pm-btn-yellow" onClick={handleSave} disabled={loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: loading ? 0.8 : 1 }}>
                {loading && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
                {loading ? "Saving..." : "Save Payment Method"}
              </button>
            </div>
          )}
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
