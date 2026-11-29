// Small pill tags, e.g. the style label and outfit details
const TagList = ({ items = [], variant = "outline", label = "Outfit details" }) => {
  if (items.length === 0) return null;

  return (
    <ul className="tag-list" aria-label={label}>
      {items.map((item) => (
        <li key={item} className={`tag tag--${variant}`}>
          {item}
        </li>
      ))}
    </ul>
  );
};

export default TagList;
