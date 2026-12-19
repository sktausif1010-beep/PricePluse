import { ShieldCheck } from "lucide-react";
import GoogleSignInButton from "./GoogleSignInButton";

export default function AuthProviderCard({ onCredential, text, disabled, loading, eyebrow, title, caption }) {
  return <section className="auth-provider-card" aria-label="Google sign-in option">
    <div className="auth-provider-heading">
      <span className="auth-provider-symbol"><ShieldCheck size={16} /></span>
      <span><small>{eyebrow}</small><strong>{title}</strong></span>
      <span className="auth-provider-badge">RECOMMENDED</span>
    </div>
    <GoogleSignInButton onCredential={onCredential} text={text} disabled={disabled} loading={loading} />
    <p>{caption}</p>
  </section>;
}
