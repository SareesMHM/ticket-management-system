import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchTicketById,
  fetchComments,
  addComment,
  fetchHistory,
  updateTicketStatus,
  updateTicketAssignment,
  deleteTicket,
} from '../api/tickets';
import { fetchAgents } from '../api/lookups';
import { LoadingState, ErrorState, EmptyState } from '../components/States';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/Badges';
import { formatDateTime } from '../utils/format';
import { STATUS_TRANSITIONS, STATUS_LABELS } from '../utils/constants';

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [agents, setAgents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState(null);

  const [actionError, setActionError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [assignUpdating, setAssignUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([fetchTicketById(id), fetchComments(id), fetchHistory(id), fetchAgents()])
      .then(([ticketRes, commentsRes, historyRes, agentsRes]) => {
        setTicket(ticketRes.data);
        setComments(commentsRes.data);
        setHistory(historyRes.data);
        setAgents(agentsRes.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentError(null);
    if (!newComment.trim()) {
      setCommentError('Comment cannot be empty');
      return;
    }
    setCommentSubmitting(true);
    try {
      const res = await addComment(id, { comment: newComment.trim() });
      setComments((prev) => [...prev, res.data]);
      setNewComment('');
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    if (!newStatus) return;
    setActionError(null);
    setStatusUpdating(true);
    try {
      const res = await updateTicketStatus(id, newStatus);
      setTicket(res.data);
      const historyRes = await fetchHistory(id);
      setHistory(historyRes.data);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAssignmentChange = async (e) => {
    const agentId = e.target.value ? Number(e.target.value) : null;
    setActionError(null);
    setAssignUpdating(true);
    try {
      const res = await updateTicketAssignment(id, agentId);
      setTicket(res.data);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setAssignUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ticket #${id}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteTicket(id);
      navigate('/tickets');
    } catch (err) {
      setActionError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState label="Loading ticket..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!ticket) return null;

  const nextStatuses = STATUS_TRANSITIONS[ticket.status] || [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            #{ticket.id} — {ticket.subject}
          </h1>
          <div className="ticket-badges">
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
            <OverdueBadge isOverdue={ticket.isOverdue} />
          </div>
        </div>
        <div className="page-header-actions">
          <Link to={`/tickets/${ticket.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {actionError && <div className="form-error-banner">{actionError}</div>}

      <div className="details-grid">
        <div className="details-main">
          <div className="card">
            <h2>Description</h2>
            <p className="ticket-description">{ticket.description}</p>
          </div>

          <div className="card">
            <h2>Comments</h2>
            {comments.length === 0 ? (
              <EmptyState message="No comments yet." />
            ) : (
              <ul className="comment-list">
                {comments.map((c) => (
                  <li key={c.id} className="comment-item">
                    <div className="comment-meta">
                      <strong>{c.userName || 'Unknown user'}</strong>
                      <span className="text-muted">{formatDateTime(c.createdAt)}</span>
                    </div>
                    <p>{c.comment}</p>
                  </li>
                ))}
              </ul>
            )}

            <form className="comment-form" onSubmit={handleAddComment}>
              <textarea
                className="input textarea"
                rows={3}
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              {commentError && <span className="field-error">{commentError}</span>}
              <button type="submit" className="btn btn-primary" disabled={commentSubmitting}>
                {commentSubmitting ? 'Posting...' : 'Add Comment'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2>Status History</h2>
            {history.length === 0 ? (
              <EmptyState message="No status history yet." />
            ) : (
              <ul className="timeline">
                {history.map((h) => (
                  <li key={h.id} className="timeline-item">
                    <span className="text-muted">{formatDateTime(h.changedAt)}</span>{' '}
                    {h.oldStatus ? (
                      <>
                        {STATUS_LABELS[h.oldStatus]} → <strong>{STATUS_LABELS[h.newStatus]}</strong>
                      </>
                    ) : (
                      <>
                        Ticket created as <strong>{STATUS_LABELS[h.newStatus]}</strong>
                      </>
                    )}
                    {h.changedByName && <span className="text-muted"> by {h.changedByName}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="details-sidebar">
          <div className="card">
            <h2>Details</h2>
            <dl className="detail-list">
              <dt>Customer</dt>
              <dd>{ticket.customerName}</dd>

              <dt>Category</dt>
              <dd>{ticket.categoryName}</dd>

              <dt>Created</dt>
              <dd>{formatDateTime(ticket.createdAt)}</dd>

              <dt>Updated</dt>
              <dd>{formatDateTime(ticket.updatedAt)}</dd>

              <dt>Due Date</dt>
              <dd>
                {formatDateTime(ticket.dueDate)} <OverdueBadge isOverdue={ticket.isOverdue} />
              </dd>
            </dl>
          </div>

          <div className="card">
            <h2>Update Status</h2>
            <select
              className="input"
              value=""
              onChange={handleStatusChange}
              disabled={statusUpdating || nextStatuses.length === 0}
            >
              <option value="">
                {nextStatuses.length === 0 ? 'No further transitions' : 'Change status to...'}
              </option>
              {nextStatuses.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="card">
            <h2>Assignment</h2>
            <select
              className="input"
              value={ticket.agentId || ''}
              onChange={handleAssignmentChange}
              disabled={assignUpdating}
            >
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
