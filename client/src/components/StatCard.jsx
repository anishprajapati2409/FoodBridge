export default function StatCard({ icon: Icon, label, value, tone = '' }) {
  return (
    <div className={`card stat-card ${tone}`}>
      <div className="icon"><Icon size={22} /></div>
      <div>
        <div className="value">{value}</div>
        <div className="label">{label}</div>
      </div>
    </div>
  );
}
