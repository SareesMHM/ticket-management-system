import { STATUSES, PRIORITIES, STATUS_LABELS } from '../utils/constants';

export default function FilterBar({ filters, onChange, categories, agents }) {
  const handleField = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

  return (
    <div className="filter-bar">
      <input
        type="text"
        className="input search-input"
        placeholder="Search tickets by subject or customer..."
        value={filters.search}
        onChange={handleField('search')}
      />

      <div className="filter-row">
        <select className="input" value={filters.status} onChange={handleField('status')}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <select className="input" value={filters.priority} onChange={handleField('priority')}>
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select className="input" value={filters.category} onChange={handleField('category')}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select className="input" value={filters.agent} onChange={handleField('agent')}>
          <option value="">All Agents</option>
          <option value="unassigned">Unassigned</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
