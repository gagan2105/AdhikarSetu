import axiosClient from './axiosClient';

export const authApi = {
  register: async (data) => {
    const res = await axiosClient.post('/auth/register', data);
    return res.data.data;
  },

  login: async (data) => {
    const res = await axiosClient.post('/auth/login', data);
    return res.data.data;
  },

  startGuest: async () => {
    const res = await axiosClient.post('/auth/guest');
    return res.data.data;
  }
};
