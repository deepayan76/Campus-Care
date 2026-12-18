import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchMetadata } from '../services/metadataService';
import { submitMaintenanceRequest } from '../services/requestService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from './LoadingSpinner';

export default function RequestForm({ onSubmitted }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const preselectedCategoryId = searchParams.get('categoryId') || '';

  const [metadata, setMetadata] = useState({ categories: [], locations: [], priorities: [] });
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: preselectedCategoryId,
    location_id: '',
    room_details: '',
    priority: 'MEDIUM',
    guest_name: '',
    guest_email: '',
    guest_phone: '',
  });

  useEffect(() => {
    let cancelled = false;
    fetchMetadata()
      .then((data) => {
        if (!cancelled) {
          setMetadata(data);
          if (preselectedCategoryId) {
            const exists = data.categories.some(
              (cat) => String(cat.id) === String(preselectedCategoryId)
            );
            if (exists) {
              setForm((prev) => ({ ...prev, category_id: String(preselectedCategoryId) }));
            }
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load form categories and campus locations.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingMeta(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [preselectedCategoryId]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        title: form.title,
        description: form.description,
        category_id: Number(form.category_id),
        location_id: Number(form.location_id),
        room_details: form.room_details,
        priority: form.priority,
        ...(user
          ? { guest_phone: form.guest_phone }
          : {
              guest_name: form.guest_name,
              guest_email: form.guest_email,
              guest_phone: form.guest_phone,
            }),
      };

      const created = await submitMaintenanceRequest(payload);
      addToast(`Request ${created.request_code} submitted successfully.`, 'success');
      setForm({
        title: '',
        description: '',
        category_id: '',
        location_id: '',
        room_details: '',
        priority: 'MEDIUM',
        guest_name: '',
        guest_email: '',
        guest_phone: '',
      });
      if (onSubmitted) {
        onSubmitted(created);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit maintenance request.');
      addToast(err.message || 'Failed to submit maintenance request.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingMeta) {
    return <LoadingSpinner label="Loading campus categories and locations..." />;
  }

  const selectedService = metadata.categories.find(
    (cat) => String(cat.id) === String(form.category_id)
  );

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {selectedService && (
        <div className="alert alert-info" style={{ marginBottom: 0 }}>
          <strong>Selected Service:</strong> {selectedService.name}
          {selectedService.description ? ` — ${selectedService.description}` : ''}
        </div>
      )}

      {!user && (
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="guest_name" className="form-label">
              Your Name (optional)
            </label>
            <input
              id="guest_name"
              name="guest_name"
              type="text"
              className="form-control"
              placeholder="Leave blank to submit as Guest User"
              value={form.guest_name}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="guest_email" className="form-label">
              Contact Email (optional)
            </label>
            <input
              id="guest_email"
              name="guest_email"
              type="email"
              className="form-control"
              placeholder="Optional email"
              value={form.guest_email}
              onChange={handleChange}
            />
          </div>
        </div>
      )}

      <div className="form-field">
        <label htmlFor="title" className="form-label">
          Issue Summary<span className="required-mark">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="form-control"
          placeholder="Brief description of the problem (e.g., Flickering ceiling lights in Room 204)"
          maxLength={180}
          value={form.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="category_id" className="form-label">
            Maintenance Category<span className="required-mark">*</span>
          </label>
          <select
            id="category_id"
            name="category_id"
            className="form-control"
            value={form.category_id}
            onChange={handleChange}
            required
          >
            <option value="">Select category...</option>
            {metadata.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="location_id" className="form-label">
            Campus Location<span className="required-mark">*</span>
          </label>
          <select
            id="location_id"
            name="location_id"
            className="form-control"
            value={form.location_id}
            onChange={handleChange}
            required
          >
            <option value="">Select building / zone...</option>
            {metadata.locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name} ({loc.building_code})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="room_details" className="form-label">
            Floor / Room / Specific Area
          </label>
          <input
            id="room_details"
            name="room_details"
            type="text"
            className="form-control"
            placeholder="e.g., 2nd Floor, Lecture Hall 204"
            maxLength={120}
            value={form.room_details}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label htmlFor="priority" className="form-label">
            Suggested Urgency
          </label>
          <select
            id="priority"
            name="priority"
            className="form-control"
            value={form.priority}
            onChange={handleChange}
          >
            {(metadata.priorities.length > 0
              ? metadata.priorities
              : ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
            ).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="guest_phone" className="form-label">
          Contact Phone (optional)
        </label>
        <input
          id="guest_phone"
          name="guest_phone"
          type="tel"
          className="form-control"
          placeholder="Optional phone number for follow-up"
          maxLength={30}
          value={form.guest_phone}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor="description" className="form-label">
          Detailed Description<span className="required-mark">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className="form-control"
          placeholder="Describe what happened, any safety concerns, and when it was first noticed."
          value={form.description}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Submitting Request...' : 'Submit Maintenance Request'}
        </button>
      </div>
    </form>
  );
}
