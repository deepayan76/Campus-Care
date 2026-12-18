import { apiRequest } from './apiClient';

export async function fetchMetadata() {
  const res = await apiRequest('/metadata', { auth: false });
  return res.data;
}
