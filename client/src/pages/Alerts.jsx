import { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ productId: "", targetPrice: "" });
  const [error, setError] = useState("");
  const [editing, setEditing] = useState({ id: "", targetPrice: "" });

  const load = () => {
    Promise.all([api.get("/alerts"), api.get("/products")])
      .then(([alertsRes, productsRes]) => {
        setAlerts(alertsRes.data.data.alerts);
        setProducts(productsRes.data.data.products);
      })
      .catch((err) => setError(err.response?.data?.message || "Unable to load alerts"));
  };
  useEffect(() => { load(); }, []);

  const create = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/alerts", { productId: form.productId, targetPrice: Number(form.targetPrice) });
      setForm({ productId: "", targetPrice: "" });
      load();
    } catch (err) { setError(err.response?.data?.message || "Unable to create alert"); }
  };

  const updateStatus = async (alert, status) => {
    await api.patch(`/alerts/${alert._id}`, { status });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/alerts/${id}`);
    load();
  };

  const saveTarget = async (event, id) => {
    event.preventDefault();
    await api.patch(`/alerts/${id}`, { targetPrice: Number(editing.targetPrice) });
    setEditing({ id: "", targetPrice: "" });
    load();
  };

  return (
    <div className="app-shell">
      <Navbar title="Price alerts" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Price targets" title="Price alerts" description="Set the price you want to pay and PricePulse will keep watch." />
        {error && <div className="alert error">{error}</div>}
        <form className="panel form-panel inline-form" onSubmit={create}>
          <label>Product<select required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}><option value="">Select product</option>{products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}</select></label>
          <label>Target price<input type="number" min="1" required value={form.targetPrice} onChange={(e) => setForm({ ...form, targetPrice: e.target.value })} /></label>
          <button className="button primary" type="submit">Create alert</button>
        </form>
        <section className="panel">
          {alerts.length ? alerts.map((alert) => (
            <article className="alert-row" key={alert._id}>
              <div>
                <h3>{alert.product?.name || "Unknown product"}</h3>
                {editing.id === alert._id ? (
                  <form onSubmit={(event) => saveTarget(event, alert._id)}>
                    <input type="number" min="1" required value={editing.targetPrice} onChange={(event) => setEditing({ id: alert._id, targetPrice: event.target.value })} />
                  </form>
                ) : <p>Target: INR {alert.targetPrice}</p>}
              </div>
              <span className={`status ${alert.status}`}>{alert.status}</span>
              {editing.id === alert._id
                ? <button className="button secondary" onClick={(event) => saveTarget(event, alert._id)}>Save</button>
                : <button className="button secondary" onClick={() => setEditing({ id: alert._id, targetPrice: String(alert.targetPrice) })}>Edit</button>}
              {alert.status === "active" && <button className="button secondary" onClick={() => updateStatus(alert, "paused")}>Pause</button>}
              {alert.status === "paused" && <button className="button secondary" onClick={() => updateStatus(alert, "active")}>Resume</button>}
              <button className="icon-button" title="Delete" onClick={() => remove(alert._id)}><Trash2 size={16} /></button>
            </article>
          )) : <div className="empty-state"><p>No alerts created.</p></div>}
        </section>
      </main>
    </div>
  );
}
