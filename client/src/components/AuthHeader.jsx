import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BrandMark from "./BrandMark";

export default function AuthHeader() {
  return <header className="auth-header">
    <Link className="landing-brand" to="/"><span className="landing-logo"><BrandMark /></span><b>Price<span>Pulse</span></b><span className="auth-brand-caption">Shop smarter. Spend better.</span></Link>
    <Link className="auth-home-link" to="/"><ArrowLeft size={15} /> Home</Link>
  </header>;
}
