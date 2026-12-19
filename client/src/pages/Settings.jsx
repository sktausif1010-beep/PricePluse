import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Bell, CircleUserRound, LogOut, ShieldCheck, Link2 } from "lucide-react";
import GoogleSignInButton from "../components/GoogleSignInButton";
import PageHeader from "../components/PageHeader";

export default function Settings() {
  const { user, logout, linkGoogleAccount } = useAuth();
  const [linkMessage, setLinkMessage] = useState("");
  const [linkError, setLinkError] = useState("");
  const [linking, setLinking] = useState(false);
  const connectGoogle = async (credential) => {
    setLinking(true); setLinkMessage(""); setLinkError("");
    try { await linkGoogleAccount(credential); setLinkMessage("Google is now linked to this account."); }
    catch (error) { setLinkError(error.response?.data?.message || "Could not link this Google account."); }
    finally { setLinking(false); }
  };
  return <div className="app-shell"><Navbar title="Settings" /><Sidebar /><main className="main-content">
    <PageHeader eyebrow="Preferences" title="Settings" description="Manage your account, notifications and sign-in preferences." />
    <section className="panel"><div className="section-title"><h2><CircleUserRound size={19} />Account</h2></div><p className="form-note">Your PricePulse account details.</p><div className="metric-row"><div><span>Name</span><strong>{user?.name || "—"}</strong></div><div><span>Email</span><strong>{user?.email || "—"}</strong></div></div></section>
    <section className="panel"><div className="section-title"><h2><Bell size={19} />Price updates</h2></div><p className="form-note">Manage your price alerts and notifications from their dedicated pages.</p><div className="hero-actions"><Link className="button secondary" to="/alerts">Manage alerts</Link><Link className="button secondary" to="/notifications">Notifications</Link></div></section>
    <section className="panel"><div className="section-title"><h2><Link2 size={19} />Sign-in methods</h2></div><p className="form-note">{user?.googleLinked ? "Google is connected to your PricePulse account." : "Link Google after signing in to your existing account. The verified Google email must match your account email."}</p>{linkError && <div className="alert error" role="alert">{linkError}</div>}{linkMessage && <div className="alert success" role="status">{linkMessage}</div>}{user?.googleLinked ? <p className="form-note">Google sign-in is linked.</p> : <GoogleSignInButton onCredential={connectGoogle} text="continue_with" disabled={linking} loading={linking} />}</section>
    <section className="panel"><div className="section-title"><h2><ShieldCheck size={19} />Session</h2></div><p className="form-note">Sign out of your PricePulse account on this device.</p><button className="button secondary" onClick={logout}><LogOut size={16} />&nbsp; Sign out</button></section>
  </main></div>;
}
