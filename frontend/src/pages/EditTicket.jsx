import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TicketForm from '../components/TicketForm';
import { fetchTicketById, updateTicket } from '../api/tickets';
import { fetchCustomers, fetchCategories, fetchAgents } from '../api/lookups';
import { LoadingState, ErrorState } from '../components/States';

export default function EditTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [lookups, setLookups] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([fetchTicketById(id), fetchCustomers(), fetchCategories(), fetchAgents()])
      .then(([ticketRes, customers, categories, agents]) => {
        setTicket(ticketRes.data);
        setLookups({ customers: customers.data, categories: categories.data, agents: agents.data });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleSubmit = async (payload) => {
    await updateTicket(id, payload);
    navigate(`/tickets/${id}`);
  };

  if (loading) return <LoadingState label="Loading ticket..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!ticket) return null;

  return (
    <div className="page page-narrow">
      <h1 className="page-title">Edit Ticket #{ticket.id}</h1>
      <TicketForm
        initialValues={{
          subject: ticket.subject,
          description: ticket.description,
          customerId: String(ticket.customerId),
          categoryId: String(ticket.categoryId),
          agentId: ticket.agentId ? String(ticket.agentId) : '',
          priority: ticket.priority,
        }}
        customers={lookups.customers}
        categories={lookups.categories}
        agents={lookups.agents}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />
    </div>
  );
}
