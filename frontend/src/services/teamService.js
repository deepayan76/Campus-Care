import { apiRequest } from './apiClient';

export async function fetchTeamRequests(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  });
  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await apiRequest(`/team/requests${qs}`);
  return res.data;
}

export async function postTeamProgressUpdate(requestId, payload) {
  const res = await apiRequest(`/team/requests/${requestId}/updates`, {
    method: 'POST',
    body: payload,
  });
  return res.data.request;
}
