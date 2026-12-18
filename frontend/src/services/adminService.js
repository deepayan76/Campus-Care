import { apiRequest } from './apiClient';

export async function fetchAdminRequests(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  });
  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await apiRequest(`/admin/requests${qs}`);
  return res.data;
}

export async function classifyAndAssignRequest(requestId, payload) {
  const res = await apiRequest(`/admin/requests/${requestId}/classify-assign`, {
    method: 'PATCH',
    body: payload,
  });
  return res.data.request;
}
