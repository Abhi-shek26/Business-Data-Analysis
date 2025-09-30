import axios from 'axios';

const apiClient = axios.create({
    baseURL: '/api'
});

export const uploadFiles = (formData) => {
    return apiClient.post('/analyze', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

export const getAnalysisResult = (jobId) => {
    return apiClient.get(`/result/${jobId}`);
};
