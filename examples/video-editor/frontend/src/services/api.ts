import axios from 'axios';
import type { VideoProject, VideoClip, VideoEffect } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const projectsAPI = {
  getAll: () => apiClient.get<VideoProject[]>('/api/projects'),
  getById: (id: number) => apiClient.get<VideoProject>(`/api/projects/${id}`),
  create: (data: Omit<VideoProject, 'id' | 'created_at' | 'updated_at'>) => 
    apiClient.post<VideoProject>('/api/projects', data),
  update: (id: number, data: Partial<VideoProject>) => 
    apiClient.put<VideoProject>(`/api/projects/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/projects/${id}`),
};

export const clipsAPI = {
  getByProject: (projectId: number) => 
    apiClient.get<VideoClip[]>(`/api/projects/${projectId}/clips`),
  create: (projectId: number, data: Omit<VideoClip, 'id' | 'created_at'>) => 
    apiClient.post<VideoClip>(`/api/projects/${projectId}/clips`, data),
  delete: (id: number) => apiClient.delete(`/api/clips/${id}`),
};

export default apiClient;
