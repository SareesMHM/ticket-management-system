import { get, post, put, del } from './client';

export function fetchTickets(params) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  });
  const qs = query.toString();
  return get(`/tickets${qs ? `?${qs}` : ''}`);
}

export function fetchTicketById(id) {
  return get(`/tickets/${id}`);
}

export function createTicket(payload) {
  return post('/tickets', payload);
}

export function updateTicket(id, payload) {
  return put(`/tickets/${id}`, payload);
}

export function deleteTicket(id) {
  return del(`/tickets/${id}`);
}

export function updateTicketStatus(id, status) {
  return put(`/tickets/${id}/status`, { status });
}

export function updateTicketAssignment(id, agentId) {
  return put(`/tickets/${id}/assignment`, { agentId });
}

export function fetchComments(id) {
  return get(`/tickets/${id}/comments`);
}

export function addComment(id, payload) {
  return post(`/tickets/${id}/comments`, payload);
}

export function fetchHistory(id) {
  return get(`/tickets/${id}/history`);
}
