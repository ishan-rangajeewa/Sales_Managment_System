import axiosClient from './axiosClient';

const salesOrderApi = {
  getAll: () => axiosClient.get('/salesorders'),
  getById: (id) => axiosClient.get(`/salesorders/${id}`),
  create: (data) => axiosClient.post('/salesorders', data),
  update: (id, data) => axiosClient.put(`/salesorders/${id}`, data),
  delete: (id) => axiosClient.delete(`/salesorders/${id}`),
};

export default salesOrderApi;
