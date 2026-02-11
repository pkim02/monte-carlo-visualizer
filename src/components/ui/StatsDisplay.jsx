import './StatsDisplay.css';

export function StatsDisplay({ stats }) {
  return (
    <div className="stats-display">
      {stats.map((stat) => (
        <div key={stat.label} className="stats-display__item">
          <span className="stats-display__label">{stat.label}</span>
          <span className="stats-display__value">{stat.value}</span>
        </div>
      ))}
    </div>
  );
}
