export default function PageHeader({ eyebrow, title, description, actions, className = "" }) {
  return <header className={`page-heading ${className}`.trim()}>
    <div className="page-heading-copy">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="page-heading-description">{description}</p>}
    </div>
    {actions && <div className="page-heading-actions">{actions}</div>}
  </header>;
}
