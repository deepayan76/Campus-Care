import { apiRequest } from './apiClient';

export async function getCatalogue() {
  const res = await apiRequest('/catalogue', { auth: false });
  return res.services || [];
}

export async function addCatalogueService(data) {
  return apiRequest('/catalogue', {
    method: 'POST',
    body: data,
  });
}
