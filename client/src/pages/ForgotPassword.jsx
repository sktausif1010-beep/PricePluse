import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../services/api";
import AuthHeader from "../components/AuthHeader";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError(""); setMessage("");
    try {
      const response = await api.post("/auth/forgot-password", { email });
      setMessage(response.data.message || "If your account can reset its password, you will receive a link shortly.");
    } catch (err) { setError(err.response?.data?.message || "Unable to request a password reset right now."); }
    finally { setLoading(false); }
  };
  return <div className="auth-page"><AuthHeader mode="login" /><main className="auth-layout auth-layout-single"><form className="auth-card" onSubmit={submit}>
    <div className="auth-form-heading"><h2>Reset your password</h2><p>Enter your account email and we’ll send a reset link if an account is eligible.</p></div>
    {error && <div className="alert error" role="alert">{error}</div>}{message && <div className="alert success" role="status">{message}</div>}
    <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
    <button className="button primary auth-submit" disabled={loading}>{loading ? "Sending..." : <>Send Reset Link <ArrowRight size={16} /></>}</button>
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </form></main></div>;
}
