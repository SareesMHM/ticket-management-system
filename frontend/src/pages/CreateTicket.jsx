import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TicketForm from '../components/TicketForm';
import { createTicket } from '../api/tickets';
import { fetchCustomers, fetchCategories, fetchAgents } from '../api/lookups';
import { LoadingState, ErrorState } from '../components/States';

export default function CreateTicket() {
  const navigate = useNavigate();
  const [lookups, setLookups] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([fetchCustomers(), fetchCategories(), fetchAgents()])
      .then(([customers, categories, agents]) => {
        setLookups({ customers: customers.data, categories: categories.data, agents: agents.data });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (payload) => {
    const res = await createTicket(payload);
    navigate(`/tickets/${res.data.id}`);
  };

  if (loading) return <LoadingState label="Loading form..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="page page-narrow">
      <h1 className="page-title">Create Ticket</h1>
      <TicketForm
        initialValues={{}}
        customers={lookups.customers}
        categories={lookups.categories}
        agents={lookups.agents}
        onSubmit={handleSubmit}
        submitLabel="Create Ticket"
      />
    </div>
  );
}
