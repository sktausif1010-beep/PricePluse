import { BellRing, Link2, TrendingDown } from "lucide-react";

const steps = [
  { icon: Link2, title: "Add a product", text: "Paste a supported store link." },
  { icon: TrendingDown, title: "Follow the price", text: "Keep its price history in view." },
  { icon: BellRing, title: "Get the right-time alert", text: "Know when it reaches your target." }
];

export default function RegisterJourneyPreview() {
  return <section className="register-journey" aria-label="How PricePulse works">
    <div className="register-journey-heading"><span>YOUR FIRST SMARTER BUY</span><b>3 simple steps</b></div>
    <div className="register-journey-steps">{steps.map(({ icon: Icon, title, text }, index) => <div className="register-journey-step" key={title}>
      <span className="register-step-number">0{index + 1}</span><span className="register-step-icon"><Icon size={17} /></span><span className="register-step-copy"><b>{title}</b><small>{text}</small></span>
    </div>)}</div>
  </section>;
}
