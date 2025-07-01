import axios from 'axios';
import { MovieSearchResult } from '@/components/features/search/SearchMovie';

const BASE_URL = 'https://benestjs-production.up.railway.app';

export const getAllMovies = async (): Promise<MovieSearchResult[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/movies`);
    console.log('API Response:', response.data);
    
    // Ensure we return an array
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      // If the API returns { data: [...] }
      return response.data.data;
    } else {
      console.error('API response is not an array:', response.data);
      return [];
    }
  } catch (error) {
    console.error('Lỗi khi fetch movies:', error);
    return [];
  }
};

export const getMovieDetails = async (id: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/movies/${id}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi getMovieDetails:', error);
    return null;
  }
};

