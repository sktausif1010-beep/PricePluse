import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthHeader from "../components/AuthHeader";
import AuthProviderCard from "../components/AuthProviderCard";
import RegisterJourneyPreview from "../components/RegisterJourneyPreview";

export default function Register() {
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const completeGoogleRegistration = async (credential) => {
    setLoading(true);
    setError("");
    try {
      await googleLogin(credential);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const code = err.response?.data?.code;
      setError(code === "GOOGLE_LINK_REQUIRED"
        ? "An account already exists with this email. Sign in with your password, then link Google from Settings."
        : err.response?.data?.message || "Google registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }
    try {
      await register(form.name, form.email, form.password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  return <div className="auth-page">
      <AuthHeader />
    <main className="auth-layout">
      <section className="auth-story auth-story-register">
        <p className="auth-story-kicker"><span /> A SMARTER WAY TO SHOP</p>
        <h1>Save more on<br /><span>what you love.</span></h1>
        <p className="auth-story-copy">Bring your shortlist together, follow prices across stores, and know when it is a good time to buy.</p>
        <RegisterJourneyPreview />
        <div className="auth-platform-note"><span className="auth-platform-dot" /> Works with supported Amazon and Flipkart products</div>
      </section>
      <form className="auth-card auth-panel register-card" onSubmit={submit}>
        <div className="auth-form-heading"><span className="auth-form-step">GET STARTED FREE</span><h2>Create Your Account</h2><p>Start tracking prices and saving smarter.</p></div>
        {error && <div className="alert error" role="alert">{error}</div>}
        <AuthProviderCard onCredential={completeGoogleRegistration} disabled={loading} loading={loading} text="signup_with" eyebrow="QUICK ACCOUNT SETUP" title="Create with Google" caption="Set up your PricePulse account in one secure step." />
        <div className="auth-divider"><span>OR SIGN UP WITH EMAIL</span></div>
        <label>Full Name<input autoComplete="name" placeholder="Your name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<span className="password-field"><input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        <label>Confirm Password<input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></label>
        <button className="button primary auth-submit" disabled={loading}>{loading ? "Creating account..." : <>Create Account <ArrowRight size={16} /></>}</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign In</Link></p>
      </form>
    </main>
  </div>;
}
