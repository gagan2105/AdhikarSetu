import axiosClient from './axiosClient';

export const rejectionApi = {
  explainText: async (originalText) => {
    const res = await axiosClient.post('/rejections/explain', { originalText });
    return res.data.data;
  },

  explainFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const res = await axiosClient.post('/rejections/explain', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data.data;
  },

  getHistory: async () => {
    const res = await axiosClient.get('/rejections/history');
    return res.data.data;
  }
};
