import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PriceChart from "../components/PriceChart";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState({ history: [], stats: {} });
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [edit, setEdit] = useState({ name: "", image: "", productUrl: "", trackingMode: "manual" });

  const load = () => {
    Promise.all([api.get(`/products/${id}`), api.get(`/products/${id}/history`)])
      .then(([productRes, historyRes]) => {
        setProduct(productRes.data.data.product);
        setHistory(historyRes.data.data);
        const item = productRes.data.data.product;
        setEdit({
          name: item.name,
          image: item.image || "",
          productUrl: item.productUrl || "",
          trackingMode: item.trackingMode
        });
      })
      .catch((err) => setError(err.response?.data?.message || "Unable to load product"));
  };
  useEffect(() => { load(); }, [id]);

  const updatePrice = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post(`/products/${id}/price`, { price: Number(price) });
      setPrice("");
      setMessage("Price updated");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update price");
    }
  };

  const updateProduct = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.patch(`/products/${id}`, edit);
      setMessage("Product details updated");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update product");
    }
  };

  const deleteProduct = async () => {
    if (!window.confirm("Remove this product and its tracking history?")) return;
    try {
      await api.delete(`/products/${id}`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove product");
    }
  };

  return (
    <div className="app-shell">
      <Navbar title="Product details" /><Sidebar />
      <main className="main-content">
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        {!product ? <div className="page-loading">Loading product...</div> : (
          <>
            <div className="page-heading product-detail-heading"><div className="product-detail-identity">{product.image && <img className="product-detail-image" src={product.image} alt={product.name} decoding="async" /> }<div><p className="eyebrow">{product.source}</p><h1>{product.name}</h1></div></div><strong className="current-price">INR {product.currentPrice}</strong></div>
            <div className="detail-grid">
              <section className="panel">
                <h2>Price history</h2>
                <PriceChart history={history.history} />
                <div className="metric-row"><span>Lowest<strong>{history.stats.lowest ?? "-"}</strong></span><span>Highest<strong>{history.stats.highest ?? "-"}</strong></span><span>Average<strong>{history.stats.average ? history.stats.average.toFixed(0) : "-"}</strong></span></div>
              </section>
              <section className="panel">
                <h2>Update recorded price</h2>
                <form onSubmit={updatePrice}>
                  <label>New price<input type="number" min="1" required value={price} onChange={(e) => setPrice(e.target.value)} /></label>
                  <button className="button primary" type="submit">Save price</button>
                </form>
                <p className="form-note">This is a manually submitted price and is labelled accordingly in history.</p>
              </section>
              <section className="panel">
                <h2>Edit product</h2>
                <form className="form-panel" onSubmit={updateProduct}>
                  <label>Name<input required value={edit.name} onChange={(event) => setEdit({ ...edit, name: event.target.value })} /></label>
                  <label>Image URL<input type="url" value={edit.image} onChange={(event) => setEdit({ ...edit, image: event.target.value })} /></label>
                  <label>Shopping URL<input type="url" value={edit.productUrl} onChange={(event) => setEdit({ ...edit, productUrl: event.target.value })} /></label>
                  <label>Tracking method<select value={edit.trackingMode} onChange={(event) => setEdit({ ...edit, trackingMode: event.target.value })}><option value="manual">Manual price updates</option><option value="automatic">Automatic retrieval (if configured)</option></select></label>
                  <button className="button secondary" type="submit">Save details</button>
                  <button className="button" type="button" onClick={deleteProduct}>Remove product</button>
                </form>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
