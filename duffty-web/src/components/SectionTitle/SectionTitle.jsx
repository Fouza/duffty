export default function SectionTitle({ eyebrow = 'DUFFTY PARFUMS', title, text, as: Tag = 'h2' }) {
  return (
    <div className="section-title">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <Tag>{title}</Tag>
      {text && <p>{text}</p>}
    </div>
  );
}
