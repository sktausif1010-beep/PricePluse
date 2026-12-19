import { ShieldCheck, TrendingDown } from "lucide-react";

export default function AuthPricePreview() {
  return <div className="auth-preview" aria-label="PricePulse price tracking preview">
    <div className="auth-preview-head"><span className="auth-preview-mark"><TrendingDown size={17} /></span><span><b>Price watch</b><small>MacBook Air M2 · Amazon</small></span><i>TRACKING</i></div>
    <div className="auth-preview-price"><strong>₹89,990</strong><span><TrendingDown size={15} /> 6% this month</span></div>
    <svg className="auth-preview-chart" viewBox="0 0 420 84" role="img" aria-label="Price trend moving downward"><defs><linearGradient id="authTrendFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity=".24"/><stop offset="1" stopColor="#10b981" stopOpacity="0"/></linearGradient></defs><path d="M0 20 C35 18 36 35 75 30 S116 25 146 42 S187 38 221 50 S267 43 300 60 S345 51 378 65 S402 59 420 68 V84 H0Z" fill="url(#authTrendFill)"/><path d="M0 20 C35 18 36 35 75 30 S116 25 146 42 S187 38 221 50 S267 43 300 60 S345 51 378 65 S402 59 420 68" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round"/></svg>
    <div className="auth-preview-foot"><span><ShieldCheck size={14} /> Price alerts when it drops</span><span>Last 30 days</span></div>
  </div>;
}
