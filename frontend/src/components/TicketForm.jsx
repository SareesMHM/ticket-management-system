import { useState } from 'react';
import { PRIORITIES } from '../utils/constants';

const initialState = {
  subject: '',
  description: '',
  customerId: '',
  categoryId: '',
  agentId: '',
  priority: 'MEDIUM',
};

export default function TicketForm({ initialValues, customers, categories, agents, onSubmit, submitLabel }) {
  const [values, setValues] = useState({ ...initialState, ...initialValues });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const handleChange = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  const validate = () => {
    const errs = {};
    if (!values.subject.trim()) errs.subject = 'Subject is required';
    else if (values.subject.length > 200) errs.subject = 'Subject must be 200 characters or fewer';

    if (!values.description.trim()) errs.description = 'Description is required';
    if (!values.customerId) errs.customerId = 'Please select a customer';
    if (!values.categoryId) errs.categoryId = 'Please select a category';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        subject: values.subject.trim(),
        description: values.description.trim(),
        customerId: Number(values.customerId),
        categoryId: Number(values.categoryId),
        agentId: values.agentId ? Number(values.agentId) : null,
        priority: values.priority,
      });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      {submitError && <div className="form-error-banner">{submitError}</div>}

      <div className="form-group">
        <label htmlFor="subject">Subject *</label>
        <input
          id="subject"
          type="text"
          className={`input ${errors.subject ? 'input-error' : ''}`}
          value={values.subject}
          onChange={handleChange('subject')}
          maxLength={200}
        />
        {errors.subject && <span className="field-error">{errors.subject}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description *</label>
        <textarea
          id="description"
          className={`input textarea ${errors.description ? 'input-error' : ''}`}
          rows={5}
          value={values.description}
          onChange={handleChange('description')}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="customerId">Customer *</label>
          <select
            id="customerId"
            className={`input ${errors.customerId ? 'input-error' : ''}`}
            value={values.customerId}
            onChange={handleChange('customerId')}
          >
            <option value="">Select a customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
          {errors.customerId && <span className="field-error">{errors.customerId}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="categoryId">Category *</label>
          <select
            id="categoryId"
            className={`input ${errors.categoryId ? 'input-error' : ''}`}
            value={values.categoryId}
            onChange={handleChange('categoryId')}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <span className="field-error">{errors.categoryId}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select id="priority" className="input" value={values.priority} onChange={handleChange('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="agentId">Assigned Agent</label>
          <select id="agentId" className="input" value={values.agentId} onChange={handleChange('agentId')}>
            <option value="">Unassigned</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
