// src/api/utils.ts

export const BASE_URL = 'https://benestjs-production.up.railway.app/api';

export const fetcher = async (...args: Parameters<typeof fetch>) => {
  const response = await fetch(...args);
  
  if (!response.ok) {
    const error = new Error('An error occurred while fetching the data.');
    throw error;
  }
  
  return response.json();
};

export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

export const handleApiError = (error: unknown) => {
  console.error('API Error:', error);
  throw error;
};