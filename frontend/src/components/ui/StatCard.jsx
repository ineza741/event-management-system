export default function StatCard({ title, value, detail, icon: Icon, tone = 'blue' }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
      {Icon && <Icon size={26} />}
    </article>
  );
}
