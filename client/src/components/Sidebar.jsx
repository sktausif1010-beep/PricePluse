import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Bell, Bookmark, ChartNoAxesColumnIncreasing, CircleUserRound, GitCompareArrows, LayoutDashboard, LogOut, Menu, Search, Settings, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import BrandMark from "./BrandMark";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Track Product", icon: Search },
  { to: "/watchlist", label: "Watchlist", icon: Bookmark },
  { to: "/alerts", label: "Price Alerts", icon: Bell },
  { to: "/compare", label: "Compare", icon: GitCompareArrows },
  { to: "/notifications", label: "Notifications", icon: Bell, badge: true },
  { to: "/profile", label: "Profile", icon: CircleUserRound },
  { to: "/settings", label: "Settings", icon: Settings }
];

export default function Sidebar() {
  const { logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    api.get("/notifications").then(({ data }) => setUnread((data.data.notifications || []).filter((item) => !item.isRead).length)).catch(() => {});
  }, [location.pathname]);
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return <>
    <button className="mobile-menu-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="app-sidebar" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X size={21} /> : <Menu size={21} />}</button>
    {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`} id="app-sidebar">
      <Link className="sidebar-brand" to="/dashboard"><span className="brand-mark"><BrandMark /></span><span>PricePulse</span></Link>
      <div className="sidebar-divider" />
    <nav className="sidebar-nav" aria-label="Application navigation">{links.map(({ to, label, icon: Icon, badge }) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? "side-link active" : "side-link"}><Icon size={19} /><span>{label}</span>{badge && unread > 0 && <b className="nav-badge">{unread}</b>}</NavLink>)}</nav>
      <button className="side-link logout-link" onClick={logout}><LogOut size={19} /><span>Logout</span></button>
      <Link className="sidebar-promo" to="/explore"><ChartNoAxesColumnIncreasing size={27} /><strong>Shop Smart.<br />Save More.</strong><span>Track your next deal <span>→</span></span></Link>
    </aside>
  </>;
}
