import axiosClient from './axiosClient';

export const eligibilityApi = {
  processQuery: async (rawInputText, inputLanguage = 'hi-IN') => {
    const res = await axiosClient.post('/eligibility/query', { rawInputText, inputLanguage });
    return res.data.data;
  },

  getHistory: async () => {
    const res = await axiosClient.get('/eligibility/history');
    return res.data.data;
  },

  draftApplication: async (eligibilityQueryId, schemeId) => {
    const res = await axiosClient.post('/applications/draft', { eligibilityQueryId, schemeId });
    return res.data.data;
  },

  updateApplication: async (id, data) => {
    const res = await axiosClient.patch(`/applications/${id}`, data);
    return res.data.data;
  }
};
