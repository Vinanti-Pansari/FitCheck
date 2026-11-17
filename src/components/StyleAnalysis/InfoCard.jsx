// Card with a small eyebrow label, a serif title and content.
// variant "dark" gives the highlighted card used for the next direction.
const InfoCard = ({ eyebrow, title, children, variant = "light", className = "" }) => (
  <section className={`info-card info-card--${variant} ${className}`.trim()}>
    {eyebrow && <p className="info-card__eyebrow">{eyebrow}</p>}
    {title && <h2 className="info-card__title">{title}</h2>}
    {children}
  </section>
);

export default InfoCard;
