export default function Timeline({ items }) {
  if (!items?.length) return null;
  return (
    <section className="card" aria-label="Reconstructed timeline">
      <h4>Timeline</h4>
      <ol className="timeline">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>
    </section>
  );
}
