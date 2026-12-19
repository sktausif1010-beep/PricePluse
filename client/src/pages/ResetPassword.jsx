import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import api from "../services/api";
import AuthHeader from "../components/AuthHeader";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError("");
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try { await api.post(`/auth/reset-password/${encodeURIComponent(token)}`, { password }); navigate("/login", { replace: true, state: { notice: "Password reset. Sign in with your new password." } }); }
    catch (err) { setError(err.response?.data?.message || "This password reset link is invalid or expired."); }
    finally { setLoading(false); }
  };
  return <div className="auth-page"><AuthHeader mode="login" /><main className="auth-layout auth-layout-single"><form className="auth-card" onSubmit={submit}>
    <div className="auth-form-heading"><h2>Choose a new password</h2><p>Use at least 8 characters for your PricePulse account.</p></div>
    {error && <div className="alert error" role="alert">{error}</div>}
    <label>New Password<span className="password-field"><input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
    <label>Confirm Password<input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
    <button className="button primary auth-submit" disabled={loading}>{loading ? "Saving..." : <>Update Password <ArrowRight size={16} /></>}</button>
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </form></main></div>;
}
