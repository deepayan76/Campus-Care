import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { addCatalogueService, getCatalogue } from '../services/catalogueService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CataloguePage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'DEPT_ADMIN';

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCatalogue = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getCatalogue();
      setServices(items);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load maintenance services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  async function handleAddService(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      const result = await addCatalogueService({ name, description });
      addToast(result.message || 'Maintenance service added successfully.', 'success');
      setName('');
      setDescription('');
      setShowAddForm(false);
      await loadCatalogue();
    } catch (err) {
      setFormError(err.message || 'Unable to add maintenance service.');
    } finally {
      setSaving(false);
    }
  }

  function getSubmitHref(serviceId) {
    const base = user?.role === 'USER' ? '/dashboard/submit' : '/submit';
    return `${base}?categoryId=${encodeURIComponent(serviceId)}`;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Maintenance Catalogue</h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setFormError('');
            }}
          >
            {showAddForm ? 'Close Form' : '+ Add Service'}
          </button>
        )}
      </div>

      {isAdmin && showAddForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <h2 className="card-title">Add Maintenance Service</h2>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          <form className="form-stack" onSubmit={handleAddService}>
            <div className="form-field">
              <label htmlFor="catalogue-service-name" className="form-label">
                Service Name<span className="required-mark">*</span>
              </label>
              <input
                id="catalogue-service-name"
                type="text"
                className="form-control"
                placeholder="e.g., Security Systems"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="catalogue-service-desc" className="form-label">
                Description (optional)
              </label>
              <textarea
                id="catalogue-service-desc"
                rows={2}
                className="form-control"
                placeholder="Short description of what this maintenance service covers"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving Service...' : 'Save Service'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <LoadingSpinner label="Loading maintenance services..." />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && services.length === 0 && (
        <EmptyState
          title="No maintenance services available"
          description="Maintenance services added by the department administrator will appear here."
        />
      )}

      {!loading && !error && services.length > 0 && (
        <div className="catalogue-grid">
          {services.map((service) => (
            <article key={service.id} className="catalogue-card">
              <div>
                <h2 className="catalogue-card-title">{service.name}</h2>
                <p className="catalogue-card-desc">
                  {service.description || 'General campus maintenance service.'}
                </p>
              </div>
              <div>
                <Link to={getSubmitHref(service.id)} className="btn btn-primary btn-sm">
                  Submit Request
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
