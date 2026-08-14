import { useEffect, useState } from 'react';
import { fetchDashboard } from '../api/lookups';
import { LoadingState, ErrorState } from '../components/States';

const STAT_CARDS = [
  { key: 'totalTickets', label: 'Total Tickets', tone: 'default' },
  { key: 'open', label: 'Open', tone: 'open' },
  { key: 'inProgress', label: 'In Progress', tone: 'in-progress' },
  { key: 'waitingForCustomer', label: 'Waiting for Customer', tone: 'waiting' },
  { key: 'resolved', label: 'Resolved', tone: 'resolved' },
  { key: 'closed', label: 'Closed', tone: 'closed' },
  { key: 'overdue', label: 'Overdue', tone: 'overdue' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchDashboard()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <LoadingState label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats) return null;

  const maxPriorityCount = Math.max(1, ...stats.ticketsByPriority.map((r) => r.count));
  const maxCategoryCount = Math.max(1, ...stats.ticketsByCategory.map((r) => r.count));

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stat-grid">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className={`stat-card stat-card-${card.tone}`}>
            <div className="stat-value">{stats[card.key]}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <h2>Tickets by Priority</h2>
          <div className="bar-chart">
            {stats.ticketsByPriority.map((row) => (
              <div className="bar-row" key={row.priority}>
                <span className="bar-label">{row.priority}</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill bar-priority-${row.priority}`}
                    style={{ width: `${(row.count / maxPriorityCount) * 100}%` }}
                  />
                </div>
                <span className="bar-count">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="summary-card">
          <h2>Tickets by Category</h2>
          <div className="bar-chart">
            {stats.ticketsByCategory.map((row) => (
              <div className="bar-row" key={row.category}>
                <span className="bar-label">{row.category}</span>
                <div className="bar-track">
                  <div className="bar-fill bar-category" style={{ width: `${(row.count / maxCategoryCount) * 100}%` }} />
                </div>
                <span className="bar-count">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
