import axiosClient from './axiosClient';

const itemApi = {
  getAll: (activeOnly = true) =>
    axiosClient.get('/items', { params: { activeOnly } }),
  getById: (id) => axiosClient.get(`/items/${id}`),
  create: (data) => axiosClient.post('/items', data),
  update: (id, data) => axiosClient.put(`/items/${id}`, data),
  delete: (id) => axiosClient.delete(`/items/${id}`),
};

export default itemApi;
