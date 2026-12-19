import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search, UserRound, Settings, LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import BrandMark from "./BrandMark";

export default function Navbar({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!query.trim() || /^https?:\/\//i.test(query.trim())) { setResults([]); return; }
    const timer = setTimeout(() => api.get("/products", { params: { search: query, limit: 5 } }).then(({ data }) => setResults(data.data.products || [])).catch(() => setResults([])), 220);
    return () => clearTimeout(timer);
  }, [query]);
  useEffect(() => { api.get("/notifications").then(({ data }) => setUnread((data.data.notifications || []).filter((item) => !item.isRead).length)).catch(() => {}); }, []);
  useEffect(() => {
    const close = (event) => { if (!searchRef.current?.contains(event.target)) setSearchOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const initials = user?.name?.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "U";

  return <header className="topbar">
    <Link className="mobile-brand" to="/dashboard"><span className="brand-mark"><BrandMark /></span><b>PricePulse</b></Link>
    <div className="topbar-search" ref={searchRef}><Search size={20} /><input value={query} onFocus={() => {setSearchOpen(true);setMenuOpen(false);}} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && /^https?:\/\//i.test(query.trim())) { navigate(`/explore?url=${encodeURIComponent(query.trim())}`); setQuery(""); setSearchOpen(false); } else if (event.key === "Enter" && results[0]) { navigate(`/product/${results[0]._id}`); setQuery(""); } if (event.key === "Escape") setSearchOpen(false); }} placeholder="Search products, paste URL..." aria-label="Search tracked products" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}
      {searchOpen && query.trim() && <div className="search-results">{/^https?:\/\//i.test(query.trim()) ? <button onClick={() => {navigate(`/explore?url=${encodeURIComponent(query.trim())}`);setQuery("");setSearchOpen(false);}}><span>Track this product</span><small>Open product URL form</small></button> : results.length ? results.map((product) => <button key={product._id} onClick={() => {navigate(`/product/${product._id}`);setQuery("");setSearchOpen(false);}}><span>{product.name}</span><small>{product.source}</small></button>) : <div className="search-no-results">No tracked products found</div>}</div>}
    </div>
    <div className="topbar-actions"><span className="topbar-title">{title}</span><Link className="notification-button" to="/notifications" aria-label="Notifications"><Bell size={20} />{unread > 0 && <i>{unread}</i>}</Link><div className="profile-menu-wrap"><button className="profile-menu-button" onClick={() => {setMenuOpen(!menuOpen);setSearchOpen(false);}}><span className="user-avatar">{initials}</span><span className="user-name">{user?.name || "Account"}</span><ChevronDown size={15} /></button>{menuOpen && <div className="profile-dropdown"><Link to="/profile" onClick={() => setMenuOpen(false)}><UserRound size={16} />Profile</Link><Link to="/settings" onClick={() => setMenuOpen(false)}><Settings size={16} />Settings</Link><button onClick={logout}><LogOut size={16} />Logout</button></div>}</div></div>
  </header>;
}
