import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchTickets } from '../api/tickets';
import { fetchCategories, fetchAgents } from '../api/lookups';
import { LoadingState, ErrorState, EmptyState } from '../components/States';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/Badges';
import Pagination from '../components/Pagination';
import FilterBar from '../components/FilterBar';
import { useDebounce } from '../hooks/useDebounce';
import { formatDateTime } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Created Date' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
];

export default function TicketsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [rawSearch, setRawSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(rawSearch, 400);

  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categories, setCategories] = useState([]);
  const [agents, setAgents] = useState([]);

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      priority: searchParams.get('priority') || '',
      category: searchParams.get('category') || '',
      agent: searchParams.get('agent') || '',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      page: parseInt(searchParams.get('page') || '1', 10),
      limit: parseInt(searchParams.get('limit') || '10', 10),
    }),
    [searchParams]
  );

  // Load dropdown data once
  useEffect(() => {
    fetchCategories().then((res) => setCategories(res.data)).catch(() => {});
    fetchAgents().then((res) => setAgents(res.data)).catch(() => {});
  }, []);

  // Push debounced search text into URL params (resets to page 1)
  useEffect(() => {
    if (debouncedSearch === (searchParams.get('search') || '')) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch) next.set('search', debouncedSearch);
    else next.delete('search');
    next.set('page', '1');
    setSearchParams(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchTickets(filters)
      .then((res) => {
        setTickets(res.data);
        setPagination(res.pagination);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [
    filters.search,
    filters.status,
    filters.priority,
    filters.category,
    filters.agent,
    filters.sortBy,
    filters.sortOrder,
    filters.page,
    filters.limit,
  ]);

  const updateParam = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const handleFilterChange = (newFilters) => {
    setRawSearch(newFilters.search);
    updateParam({
      status: newFilters.status,
      priority: newFilters.priority,
      category: newFilters.category,
      agent: newFilters.agent,
    });
  };

  const handleSortChange = (field) => {
    if (filters.sortBy === field) {
      updateParam({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' }, false);
    } else {
      updateParam({ sortBy: field, sortOrder: 'desc' }, false);
    }
  };

  const handlePageChange = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(page));
    setSearchParams(next);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Tickets</h1>
        <Link to="/tickets/new" className="btn btn-primary">
          + New Ticket
        </Link>
      </div>

      <FilterBar
        filters={{ ...filters, search: rawSearch }}
        onChange={(f) => {
          setRawSearch(f.search);
          handleFilterChange(f);
        }}
        categories={categories}
        agents={agents}
      />

      <div className="sort-bar">
        <span>Sort by:</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`sort-btn ${filters.sortBy === opt.value ? 'sort-btn-active' : ''}`}
            onClick={() => handleSortChange(opt.value)}
          >
            {opt.label} {filters.sortBy === opt.value && (filters.sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Loading tickets..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && tickets.length === 0 && (
        <EmptyState message="No tickets match your filters." />
      )}

      {!loading && !error && tickets.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Subject</th>
                  <th>Customer</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Agent</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="table-row-clickable" onClick={() => navigate(`/tickets/${t.id}`)}>
                    <td>#{t.id}</td>
                    <td className="cell-subject">{t.subject}</td>
                    <td>{t.customerName}</td>
                    <td>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td>
                      <StatusBadge status={t.status} />
                    </td>
                    <td>{t.categoryName}</td>
                    <td>{t.agentName || <span className="text-muted">Unassigned</span>}</td>
                    <td>
                      {formatDateTime(t.dueDate)} <OverdueBadge isOverdue={t.isOverdue} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="list-footer">
            <span className="text-muted">
              Showing {(pagination.page - 1) * pagination.limit + 1}-
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
            <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
          </div>
        </>
      )}
    </div>
  );
}
