import { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PageHeader from "../components/PageHeader";

export default function Compare() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [comparison, setComparison] = useState([]);

  useEffect(() => { api.get("/products").then((res) => setProducts(res.data.data.products)); }, []);
  useEffect(() => {
    if (!selected.length) { setComparison([]); return; }
    api.get(`/products/compare?ids=${selected.join(",")}`).then((res) => setComparison(res.data.data.comparisons));
  }, [selected]);

  const toggle = (id) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length < 3 ? [...current, id] : current);
  return (
    <div className="app-shell">
      <Navbar title="Compare" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Make the better choice" title="Compare products" description="Select up to three products to compare their recorded price data." actions={<span className="compare-selection-count">{selected.length} of 3 selected</span>} />
        <div className="selection-row" aria-label="Choose products to compare">{products.map((product) => <button key={product._id} aria-pressed={selected.includes(product._id)} className={selected.includes(product._id) ? "select-chip active" : "select-chip"} onClick={() => toggle(product._id)}>{product.name}</button>)}</div>
        {comparison.length ? (
          <div className="comparison-grid">
            {comparison.map(({ product, lowestPrice, highestPrice, averagePrice }) => (
              <article className="panel compare-card" key={product._id}>
                {product.image && <img src={product.image} alt="" loading="lazy" decoding="async" />}
                <h2>{product.name}</h2><p>{product.source}</p>
                <dl><div><dt>Current</dt><dd>INR {product.currentPrice}</dd></div><div><dt>Lowest</dt><dd>{lowestPrice ? `INR ${lowestPrice}` : "-"}</dd></div><div><dt>Highest</dt><dd>{highestPrice ? `INR ${highestPrice}` : "-"}</dd></div><div><dt>Average</dt><dd>{averagePrice ? `INR ${averagePrice.toFixed(0)}` : "-"}</dd></div></dl>
              </article>
            ))}
          </div>
        ) : <div className="empty-state"><p>Select up to three products to compare.</p></div>}
      </main>
    </div>
  );
}
