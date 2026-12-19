export default function BrandMark({ className = "" }) {
  return <img className={`pricepulse-mark ${className}`.trim()} src="/pricepulse-mark.svg" alt="" aria-hidden="true" />;
}
