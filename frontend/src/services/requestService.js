import { apiRequest } from './apiClient';

export async function submitMaintenanceRequest(payload) {
  const res = await apiRequest('/requests', {
    method: 'POST',
    body: payload,
    auth: true,
  });
  return res.data.request;
}

export async function trackMaintenanceRequest(requestCode) {
  const encoded = encodeURIComponent(requestCode.trim());
  const res = await apiRequest(`/requests/track/${encoded}`, { auth: false });
  return res.data.request;
}

export async function fetchMyRequests(status = '') {
  const queryString = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiRequest(`/requests/my${queryString}`);
  return res.data.requests;
}
