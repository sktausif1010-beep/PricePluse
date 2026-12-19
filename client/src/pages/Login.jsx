import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthHeader from "../components/AuthHeader";
import AuthProviderCard from "../components/AuthProviderCard";
import AuthPricePreview from "../components/AuthPricePreview";

export default function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const completeGoogleLogin = async (credential) => {
    setLoading(true);
    setError("");
    try {
      await googleLogin(credential, rememberMe);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const code = err.response?.data?.code;
      setError(code === "GOOGLE_LINK_REQUIRED"
        ? "This email already has a password account. Sign in with your password, then link Google from Settings."
        : err.response?.data?.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password, rememberMe);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return <div className="auth-page">
    <AuthHeader />
    <main className="auth-layout">
      <section className="auth-story auth-story-login">
        <p className="auth-story-kicker"><span /> YOUR NEXT SMARTER BUY STARTS HERE</p>
        <h1>Good timing.<br /><span>Better prices.</span></h1>
        <p className="auth-story-copy">Keep an eye on the products you want. PricePulse watches prices across stores and helps you spot a better time to buy.</p>
        <AuthPricePreview />
        <div className="auth-story-trust"><LockKeyhole size={15} /><span>Your account stays yours. Sign in securely and pick up where you left off.</span></div>
      </section>
      <form className="auth-card auth-panel" onSubmit={submit}>
        <div className="auth-form-heading"><span className="auth-form-step">YOUR ACCOUNT</span><h2>Welcome Back</h2><p>Sign in to track prices and discover better deals.</p></div>
        {location.state?.notice && <div className="alert success" role="status">{location.state.notice}</div>}
        {error && <div className="alert error" role="alert">{error}</div>}
        <AuthProviderCard onCredential={completeGoogleLogin} disabled={loading} loading={loading} text="continue_with" eyebrow="EXPRESS OPTION" title="Fast, secure sign-in" caption="Use your Google account. No extra password to remember." />
        <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
        <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<span className="password-field"><input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        <div className="auth-options"><label className="remember-option"><input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />Remember Me</label><Link to="/forgot-password">Forgot Password?</Link></div>
        <button className="button primary auth-submit" disabled={loading}>{loading ? "Signing in..." : <>Sign In <ArrowRight size={16} /></>}</button>
        <p className="auth-switch">Don't have an account? <Link to="/register">Create Account</Link></p>
      </form>
    </main>
  </div>;
}
