import axiosClient from './axiosClient';

// Every call accepts an AbortSignal so pages can cancel requests they no longer need.

export async function listApplications({ search, status } = {}, signal) {
  const params = {};
  if (search) params.search = search;
  if (status) params.status = status;
  const { data } = await axiosClient.get('/applications', { params, signal });
  return data;
}

export async function getApplicationSummary(signal) {
  const { data } = await axiosClient.get('/applications/summary', { signal });
  return data;
}

export async function getApplication(id, signal) {
  const { data } = await axiosClient.get(`/applications/${encodeURIComponent(id)}`, { signal });
  return data;
}

export async function createApplication(application) {
  const { data } = await axiosClient.post('/applications', application);
  return data;
}

export async function updateApplication(id, application) {
  const { data } = await axiosClient.put(`/applications/${encodeURIComponent(id)}`, application);
  return data;
}

export async function deleteApplication(id) {
  await axiosClient.delete(`/applications/${encodeURIComponent(id)}`);
}
