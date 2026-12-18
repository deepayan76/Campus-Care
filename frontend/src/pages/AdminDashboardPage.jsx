import { useCallback, useEffect, useState } from 'react';
import { fetchMetadata } from '../services/metadataService';
import { addCatalogueService, getCatalogue } from '../services/catalogueService';
import { classifyAndAssignRequest, fetchAdminRequests } from '../services/adminService';
import { trackMaintenanceRequest } from '../services/requestService';
import { useToast } from '../hooks/useToast';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import RequestTimeline from '../components/RequestTimeline';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AdminDashboardPage() {
  const { addToast } = useToast();

  const [metadata, setMetadata] = useState({ categories: [], locations: [], teams: [] });
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [teamPerformance, setTeamPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category_id: '',
    team_id: '',
    search: '',
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailUpdates, setDetailUpdates] = useState([]);
  const [modalForm, setModalForm] = useState({
    category_id: '',
    priority: 'MEDIUM',
    status: 'ASSIGNED',
    assigned_team_id: '',
    admin_notes: '',
    comment: '',
  });
  const [saving, setSaving] = useState(false);

  const [services, setServices] = useState([]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [serviceError, setServiceError] = useState('');
  const [addingService, setAddingService] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [metaData, adminData, catalogueServices] = await Promise.all([
        fetchMetadata(),
        fetchAdminRequests({
          status: filters.status,
          priority: filters.priority,
          category_id: filters.category_id,
          team_id: filters.team_id,
          search: debouncedSearch,
        }),
        getCatalogue(),
      ]);
      setMetadata(metaData);
      setRequests(adminData.requests);
      setStats(adminData.stats);
      setTeamPerformance(adminData.teamPerformance);
      setServices(catalogueServices);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load department dashboard.');
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.priority, filters.category_id, filters.team_id, debouncedSearch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function openManageModal(req) {
    setSelectedRequest(req);
    setDetailUpdates([]);
    setModalForm({
      category_id: String(req.category_id),
      priority: req.priority,
      status: req.assigned_team_id
        ? req.status === 'SUBMITTED' || req.status === 'UNDER_REVIEW'
          ? 'ASSIGNED'
          : req.status
        : 'UNDER_REVIEW',
      assigned_team_id: req.assigned_team_id ? String(req.assigned_team_id) : '',
      admin_notes: req.admin_notes || '',
      comment: '',
    });

    try {
      const full = await trackMaintenanceRequest(req.request_code);
      setDetailUpdates(full.updates || []);
    } catch {
      setDetailUpdates([]);
    }
  }

  async function handleAssignSubmit(event) {
    event.preventDefault();
    if (!selectedRequest) return;
    setSaving(true);

    try {
      const payload = {
        category_id: Number(modalForm.category_id),
        priority: modalForm.priority,
        status: modalForm.status,
        assigned_team_id: modalForm.assigned_team_id
          ? Number(modalForm.assigned_team_id)
          : null,
        admin_notes: modalForm.admin_notes,
        comment: modalForm.comment,
      };
      const updated = await classifyAndAssignRequest(selectedRequest.id, payload);
      addToast(`Request ${updated.request_code} updated (${updated.status}).`, 'success');
      setSelectedRequest(null);
      await loadDashboard();
    } catch (err) {
      addToast(err.message || 'Failed to update request.', 'error');
    } finally {
      setSaving(false);
    }
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  async function handleAddCatalogueService(event) {
    event.preventDefault();
    setServiceError('');
    setAddingService(true);

    try {
      const res = await addCatalogueService({
        name: newServiceName,
        description: newServiceDesc,
      });
      addToast(res.message || 'Maintenance service added successfully.', 'success');
      setNewServiceName('');
      setNewServiceDesc('');
      const [updatedServices, updatedMeta] = await Promise.all([getCatalogue(), fetchMetadata()]);
      setServices(updatedServices);
      setMetadata(updatedMeta);
    } catch (err) {
      setServiceError(err.message || 'Failed to add maintenance service.');
    } finally {
      setAddingService(false);
    }
  }

  const isLocked =
    selectedRequest && ['COMPLETED', 'REJECTED'].includes(selectedRequest.status);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Department Administration Dashboard</h1>
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard label="Total Requests" value={stats.total} />
          <StatCard label="Awaiting Review" value={stats.submitted + stats.under_review} />
          <StatCard label="Active With Teams" value={stats.assigned + stats.in_progress} />
          <StatCard label="On Hold" value={stats.on_hold} />
          <StatCard label="Completed" value={stats.completed} />
          <StatCard label="High / Urgent Open" value={stats.high_priority_open} />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Maintenance Request Queue</h2>
        </div>

        <div className="filter-bar">
          <div className="filter-item">
            <label htmlFor="admin-search" className="form-label">
              Search ID / Title
            </label>
            <input
              id="admin-search"
              name="search"
              type="text"
              className="form-control"
              placeholder="CC-2026-0001 or keyword"
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-item">
            <label htmlFor="admin-status" className="form-label">
              Status
            </label>
            <select
              id="admin-status"
              name="status"
              className="form-control"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All Statuses</option>
              {[
                'SUBMITTED',
                'UNDER_REVIEW',
                'ASSIGNED',
                'IN_PROGRESS',
                'ON_HOLD',
                'COMPLETED',
                'REJECTED',
              ].map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="admin-priority" className="form-label">
              Priority
            </label>
            <select
              id="admin-priority"
              name="priority"
              className="form-control"
              value={filters.priority}
              onChange={handleFilterChange}
            >
              <option value="">All Priorities</option>
              {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="admin-team" className="form-label">
              Team
            </label>
            <select
              id="admin-team"
              name="team_id"
              className="form-control"
              value={filters.team_id}
              onChange={handleFilterChange}
            >
              <option value="">All Teams</option>
              {metadata.teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading department queue..." />}
        {!loading && error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && requests.length === 0 && (
          <EmptyState
            title="No maintenance requests found"
            description="No requests match the selected filters."
          />
        )}

        {!loading && !error && requests.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Issue &amp; Reporter</th>
                  <th>Category &amp; Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Team</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td className="mono">{req.request_code}</td>
                    <td>
                      <strong>{req.title}</strong>
                      <div className="form-hint">
                        {req.reporter_name}
                        {req.is_guest_submission ? ' (Guest)' : ''}
                      </div>
                    </td>
                    <td>
                      <div>{req.category_name}</div>
                      <div className="form-hint">
                        {req.location_name}
                        {req.room_details ? ` — ${req.room_details}` : ''}
                      </div>
                    </td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>{req.assigned_team_name || 'Unassigned'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openManageModal(req)}
                      >
                        {['COMPLETED', 'REJECTED'].includes(req.status) ? 'View' : 'Review / Assign'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Maintenance Team Performance</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Specialty</th>
                <th>Assigned</th>
                <th>In Progress</th>
                <th>On Hold</th>
                <th>Completed</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {teamPerformance.map((team) => (
                <tr key={team.id}>
                  <td>
                    <strong>{team.name}</strong>
                    <div className="form-hint mono">{team.code}</div>
                  </td>
                  <td>{team.specialty}</td>
                  <td>{team.assigned_count}</td>
                  <td>{team.in_progress_count}</td>
                  <td>{team.on_hold_count}</td>
                  <td>{team.completed_count}</td>
                  <td>
                    <strong>{team.total_assigned}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Maintenance Catalogue Management</h2>
        </div>

        <div className="grid-2">
          <form className="form-stack" onSubmit={handleAddCatalogueService}>
            <h3 style={{ fontSize: '0.98rem', marginBottom: 0 }}>Add New Service</h3>

            {serviceError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: 0 }}>
                {serviceError}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="admin-service-name" className="form-label">
                Service Name<span className="required-mark">*</span>
              </label>
              <input
                id="admin-service-name"
                type="text"
                className="form-control"
                placeholder="e.g., Security Systems"
                maxLength={100}
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="admin-service-desc" className="form-label">
                Description (optional)
              </label>
              <textarea
                id="admin-service-desc"
                rows={2}
                className="form-control"
                placeholder="Describe what this maintenance service handles"
                value={newServiceDesc}
                onChange={(e) => setNewServiceDesc(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={addingService}>
                {addingService ? 'Adding Service...' : 'Add Service'}
              </button>
            </div>
          </form>

          <div>
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.75rem' }}>
              Available Services ({services.length})
            </h3>
            {services.length === 0 ? (
              <EmptyState
                title="No services available"
                description="Add a maintenance service using the form."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((srv) => (
                      <tr key={srv.id}>
                        <td>
                          <strong>{srv.name}</strong>
                        </td>
                        <td>{srv.description || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedRequest && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="manage-title">
          <div className="modal-panel">
            <div className="card-header">
              <div>
                <div className="mono form-hint">{selectedRequest.request_code}</div>
                <h2 id="manage-title" className="card-title">
                  {selectedRequest.title}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedRequest(null)}
              >
                Close
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)' }}>{selectedRequest.description}</p>

            {!isLocked ? (
              <form className="form-stack" onSubmit={handleAssignSubmit}>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="modal-category" className="form-label">
                      Classification (Category)
                    </label>
                    <select
                      id="modal-category"
                      className="form-control"
                      value={modalForm.category_id}
                      onChange={(e) =>
                        setModalForm((prev) => ({ ...prev, category_id: e.target.value }))
                      }
                      required
                    >
                      {metadata.categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="modal-priority" className="form-label">
                      Priority
                    </label>
                    <select
                      id="modal-priority"
                      className="form-control"
                      value={modalForm.priority}
                      onChange={(e) =>
                        setModalForm((prev) => ({ ...prev, priority: e.target.value }))
                      }
                    >
                      {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="modal-status" className="form-label">
                      Department Action / Status
                    </label>
                    <select
                      id="modal-status"
                      className="form-control"
                      value={modalForm.status}
                      onChange={(e) =>
                        setModalForm((prev) => ({ ...prev, status: e.target.value }))
                      }
                    >
                      <option value="UNDER_REVIEW">UNDER REVIEW</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="modal-team" className="form-label">
                      Assign Maintenance Team
                    </label>
                    <select
                      id="modal-team"
                      className="form-control"
                      value={modalForm.assigned_team_id}
                      onChange={(e) =>
                        setModalForm((prev) => ({
                          ...prev,
                          assigned_team_id: e.target.value,
                          status: e.target.value && prev.status === 'UNDER_REVIEW' ? 'ASSIGNED' : prev.status,
                        }))
                      }
                      disabled={modalForm.status === 'REJECTED'}
                    >
                      <option value="">Select team...</option>
                      {metadata.teams.map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="modal-notes" className="form-label">
                    Department Notes (visible on request details)
                  </label>
                  <textarea
                    id="modal-notes"
                    rows={2}
                    className="form-control"
                    value={modalForm.admin_notes}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, admin_notes: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="modal-comment" className="form-label">
                    Timeline Update Comment
                  </label>
                  <input
                    id="modal-comment"
                    type="text"
                    className="form-control"
                    placeholder="Optional note recorded in chronological history"
                    value={modalForm.comment}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, comment: e.target.value }))
                    }
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedRequest(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Review & Assignment'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="alert alert-info">
                This request is closed ({selectedRequest.status}) and can no longer be modified.
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.25rem 0' }} />
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem' }}>Update History</h3>
            <RequestTimeline updates={detailUpdates} />
          </div>
        </div>
      )}
    </div>
  );
}
