import axiosClient from './axiosClient';

export const schemeApi = {
  getSchemes: async (params = {}) => {
    const res = await axiosClient.get('/schemes', { params });
    return res.data.data;
  },

  getSchemeById: async (schemeId) => {
    const res = await axiosClient.get(`/schemes/${schemeId}`);
    return res.data.data;
  }
};
