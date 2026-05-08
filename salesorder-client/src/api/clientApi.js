import axiosClient from './axiosClient';

const clientApi = {
  getAll: () => axiosClient.get('/clients'),
  getById: (id) => axiosClient.get(`/clients/${id}`),
  create: (data) => axiosClient.post('/clients', data),
  update: (id, data) => axiosClient.put(`/clients/${id}`, data),
  delete: (id) => axiosClient.delete(`/clients/${id}`),
};

export default clientApi;
