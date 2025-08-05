import axios from 'axios';
import { MovieSearchResult } from '@/components/features/search/SearchMovie';


export const getAllMovies = async (): Promise<MovieSearchResult[]> => {
  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/movies/user`);
    console.log('API Response:', response.data);
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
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
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/movies/${id}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi getMovieDetails:', error);
    return null;
  }
};
