import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PriceChart from "../components/PriceChart";
import { useAuth } from "../context/AuthContext";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Bookmark, Box, PiggyBank, TrendingUp, Zap } from "lucide-react";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);

function ProductThumb({ product, small = false }) {
  return product?.image
    ? <img className={small ? "product-thumb small" : "product-thumb"} src={product.image} alt="" loading="lazy" decoding="async" />
    : <div className={small ? "product-thumb small product-fallback" : "product-thumb product-fallback"}>{product?.name?.slice(0, 1) || "P"}</div>;
}

function SectionTitle({ icon: Icon, title, to, accent }) {
  return <div className="section-title"><h2>{Icon && <Icon size={19} className={accent || ""} />}{title}</h2>{to && <Link to={to}>View All <ArrowRight size={15} /></Link>}</div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [deal, setDeal] = useState(null);
  const [range, setRange] = useState("month");
  const [chartHistory, setChartHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.allSettled([api.get("/products/dashboard"), api.get("/watchlist"), api.get("/alerts"), api.get("/products/deals")])
      .then(([dashboardRes, watchRes, alertRes, dealRes]) => {
        if (!alive) return;
        if (dashboardRes.status === "fulfilled") setData(dashboardRes.value.data.data);
        else setError(dashboardRes.reason.response?.data?.message || "Unable to load dashboard");
        if (watchRes.status === "fulfilled") setWatchlist(watchRes.value.data.data.products || []);
        if (alertRes.status === "fulfilled") setAlerts((alertRes.value.data.data.alerts || []).filter((item) => item.status === "active"));
        if (dealRes.status === "fulfilled") setDeal((dealRes.value.data.data.deals || [])[0] || null);
      });
    return () => { alive = false; };
  }, []);

  const chartProduct = data?.trend?.find((entry) => entry.history?.length);
  useEffect(() => {
    if (!chartProduct?.productId) { setChartHistory([]); return; }
    let alive = true;
    const queryRange = range === "week" ? "week" : range === "month" ? "month" : "all";
    api.get(`/products/${chartProduct.productId}/history`, { params: { range: queryRange } })
      .then(({ data: response }) => {
        if (!alive) return;
        let points = response.data.history || [];
        if (range === "quarter") {
          const cutoff = new Date();
          cutoff.setDate(cutoff.getDate() - 90);
          points = points.filter((point) => new Date(point.recordedAt) >= cutoff);
        }
        setChartHistory(points.map((point) => ({ date: point.recordedAt, price: point.price })));
      })
      .catch(() => { if (alive) setChartHistory(chartProduct.history); });
    return () => { alive = false; };
  }, [chartProduct?.productId, range]);
  const history = useMemo(() => chartHistory, [chartHistory]);
  const productChange = (product) => {
    const item = data?.trend?.find((entry) => String(entry.productId) === String(product._id));
    const points = item?.history || [];
    if (points.length < 2 || !points[0].price) return null;
    return Math.round(((points.at(-1).price - points[0].price) / points[0].price) * 100);
  };
  const userName = user?.name?.split(" ")[0] || "there";

  if (!data && !error) return <div className="app-shell"><Navbar title="Dashboard" /><Sidebar /><main className="main-content"><div className="dashboard-skeleton"><div /><div /><div /><div /></div></main></div>;

  return (
    <div className="app-shell">
      <Navbar title="Dashboard" /><Sidebar />
      <main className="main-content dashboard-content">
        {error && <div className="alert error">{error}</div>}
        <div className="welcome-row">
          <div className="welcome-copy"><p className="eyebrow">Your shopping, in sync</p><h1>Welcome back, <span>{userName}</span> <span className="wave">👋</span></h1><p>Track prices. Catch deals. Buy smarter.</p></div>
          {deal && <article className="deal-card"><div className="deal-icon"><Zap size={20} fill="currentColor" /></div><div className="deal-copy"><strong>Great deal! <span>🎉</span></strong><p>{deal.product?.name || "A watched product"} dropped by {Math.round(deal.dropPercentage)}%</p><Link to={deal.product?._id ? `/product/${deal.product._id}` : "/watchlist"}>View Details <ArrowRight size={15} /></Link></div><ProductThumb product={deal.product} small /></article>}
        </div>

        {data && <>
          <section className="stat-grid dashboard-stats">
            <article className="stat-card"><div className="stat-icon"><Box size={21} /></div><span>Tracked Products</span><strong>{data.totalTracked}</strong><small><TrendingUp size={14} /> Your collection</small></article>
            <article className="stat-card"><div className="stat-icon"><Bookmark size={21} /></div><span>In Watchlist</span><strong>{data.watchlist}</strong><small><TrendingUp size={14} /> Saved to watch</small></article>
            <article className="stat-card warning"><div className="stat-icon"><Bell size={21} /></div><span>Active Alerts</span><strong>{data.activeAlerts}</strong><small>Price targets set</small></article>
            <article className="stat-card"><div className="stat-icon"><PiggyBank size={21} /></div><span>Potential Savings</span><strong>{money(data.potentialSavings)}</strong><small><ArrowDownRight size={14} /> From recent drops</small></article>
          </section>

          <div className="dashboard-grid">
            <section className="panel trend-panel"><div className="section-title"><h2><TrendingUp size={19} />Price Trend Overview</h2><select aria-label="Price history range" value={range} onChange={(event) => setRange(event.target.value)}><option value="week">Last 7 Days</option><option value="month">Last 30 Days</option><option value="quarter">Last 90 Days</option><option value="all">All Time</option></select></div>{history.length ? <><p className="chart-product-label">{data.trend.find((item) => item.history?.length)?.name} · recorded prices</p><PriceChart history={history} /></> : <div className="chart-empty">Price history will appear here as your tracked products get updated.</div>}</section>

            <section className="panel recently-panel"><SectionTitle title="Recently Tracked" to="/explore" />{data.products?.length ? <div className="recent-list">{data.products.slice(0, 4).map((product) => { const change = productChange(product); return <Link className="recent-item" key={product._id} to={`/product/${product._id}`}><ProductThumb product={product} small /><div className="recent-name"><strong>{product.name}</strong><span>{product.source}</span></div><div className="recent-price"><strong>{money(product.currentPrice)}</strong>{change !== null && <span className={change <= 0 ? "positive" : "negative"}>{change <= 0 ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}{Math.abs(change)}%</span>}</div></Link>; })}</div> : <div className="empty-state compact"><p>No products tracked yet.</p><Link className="button secondary" to="/explore">Track a product</Link></div>}</section>

            <section className="panel watchlist-panel"><SectionTitle icon={Bookmark} title="Watchlist" to="/watchlist" accent="yellow-icon" />{watchlist.length ? <div className="watchlist-grid">{watchlist.slice(0, 3).map((product) => { const change = productChange(product); return <Link className="watch-card" key={product._id} to={`/product/${product._id}`}><ProductThumb product={product} /><div className="watch-info"><strong>{product.name}</strong><div><b>{money(product.currentPrice)}</b>{change !== null && <span className={change <= 0 ? "drop-pill" : "rise-pill"}>{change <= 0 ? "↓" : "↑"} {Math.abs(change)}%</span>}</div></div><Bookmark size={16} className="watch-bookmark" /></Link>; })}</div> : <div className="empty-state compact"><p>Your watchlist is ready for a product.</p><Link to="/explore">Find something to track <ArrowRight size={14} /></Link></div>}</section>

            <section className="panel alerts-panel"><SectionTitle icon={Bell} title="Active Alerts" to="/alerts" accent="yellow-icon" />{alerts.length ? <div className="active-alert-list">{alerts.slice(0, 2).map((alert) => <div className="active-alert-item" key={alert._id}><ProductThumb product={alert.product} small /><div className="active-alert-copy"><strong>{alert.product?.name || "Product alert"}</strong><span>Notify me below</span><b>{money(alert.targetPrice)}</b><small>Created {new Date(alert.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></div><span className="alert-live" title="Active" /></div>)}</div> : <div className="empty-state compact"><p>No active alerts.</p><Link to="/alerts">Set a price target <ArrowRight size={14} /></Link></div>}</section>
          </div>
        </>}
      </main>
    </div>
  );
}
