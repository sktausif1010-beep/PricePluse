import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PageHeader from "../components/PageHeader";

export default function Explore() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ name: "", productUrl: searchParams.get("url") || "", price: "", image: "", trackingMode: "manual" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await api.post("/products", { ...form, price: Number(form.price) });
      navigate(`/product/${response.data.data.product._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar title="Add product" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Track a product" title="Add to PricePulse" description="Save a product here to follow its price history and set an alert." />
        <form className="panel form-panel" onSubmit={submit}>
          {error && <div className="alert error">{error}</div>}
          <label>Product name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Shopping URL<input type="url" placeholder="https://www.amazon.in/..." value={form.productUrl} onChange={(e) => setForm({ ...form, productUrl: e.target.value })} /></label>
          <div className="form-row">
            <label>Current / starting price<input type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label>Image URL<input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></label>
          </div>
          <label>Tracking method<select value={form.trackingMode} onChange={(e) => setForm({ ...form, trackingMode: e.target.value })}><option value="manual">Manual price updates</option><option value="automatic">Automatic retrieval (if configured)</option></select></label>
          <p className="form-note">Automatic retrieval is only used when an authorized integration is available. You can always update the recorded price manually.</p>
          <button className="button primary" disabled={saving}>{saving ? "Adding..." : "Add product"}</button>
        </form>
      </main>
    </div>
  );
}
