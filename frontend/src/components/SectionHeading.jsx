export default function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="section-title">{title}</h2>
        {description && <p className="section-copy mt-3 max-w-xl text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}
