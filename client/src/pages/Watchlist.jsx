import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";

export default function Watchlist() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/watchlist").then((res) => setProducts(res.data.data.products)).catch((err) => setError(err.response?.data?.message || "Unable to load watchlist"));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await api.delete(`/watchlist/${id}`);
    load();
  };

  const filtered = products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="app-shell">
      <Navbar title="Watchlist" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Saved products" title="Watchlist" description="Keep the products you care about close and watch for better prices." actions={<input className="search-input" aria-label="Search watchlist" placeholder="Search watchlist" value={search} onChange={(e) => setSearch(e.target.value)} />} />
        {error && <div className="alert error">{error}</div>}
        {filtered.length ? (
          <div className="product-grid">
            {filtered.map((product) => (
              <article className="product-card" key={product._id}>
                <Link to={`/product/${product._id}`}>
                  {product.image ? <img src={product.image} alt="" loading="lazy" decoding="async" /> : <div className="product-placeholder">{product.name.slice(0, 1)}</div>}
                  <h3>{product.name}</h3><p>{product.source}</p><strong>INR {product.currentPrice}</strong>
                </Link>
                <button className="card-action" title="Remove" onClick={() => remove(product._id)}><Trash2 size={16} /></button>
              </article>
            ))}
          </div>
        ) : <div className="empty-state"><p>No matching saved products.</p></div>}
      </main>
    </div>
  );
}
